"""Unit and API tests for CourseWise AI Python ML service."""

from __future__ import annotations

import sys
from pathlib import Path

from fastapi.testclient import TestClient

ML_ROOT = Path(__file__).resolve().parent.parent
if str(ML_ROOT) not in sys.path:
    sys.path.insert(0, str(ML_ROOT))

from app.main import app
from evaluation import evaluate_models, load_default_datasets
from recommendation import HybridCourseRecommender


client = TestClient(app)


def test_root_endpoint():
    resp = client.get("/")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "UP"
    assert data["service"] == "coursewise-ml-service"


def test_health_endpoint():
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "UP"
    assert data["default_courses"] == 25


def test_cold_start_falls_back_to_content_based():
    courses, _, interactions = load_default_datasets()
    engine = HybridCourseRecommender(courses=courses, interactions=interactions)
    result = engine.recommend(
        profile={
            "interested_domains": ["Data Science", "Data Analytics"],
            "current_skills": ["Python"],
            "career_goal": "Data Analyst",
            "preferred_difficulty": "Beginner",
            "preferred_language": "English",
        },
        user_id=9999,
        top_k=10,
    )
    assert result["cold_start"] is True
    assert result["algorithm_used"] == "CONTENT_BASED_COLD_START"
    assert result["weights"] == {"content": 1.0, "collaborative": 0.0}
    assert len(result["recommendations"]) == 10
    top_titles = [r["title"] for r in result["recommendations"][:5]]
    assert any("Data" in t or "SQL" in t or "Python" in t for t in top_titles)
    assert "Recommended because" in result["recommendations"][0]["reason"]


def test_hybrid_recommendation_uses_collaborative_signal():
    resp = client.post(
        "/ml/recommend",
        json={
            "profile": {
                "user_id": 101,
                "interested_domains": ["Data Science", "Data Analytics"],
                "current_skills": ["Python", "Excel"],
                "career_goal": "Data Analyst",
                "preferred_difficulty": "Beginner",
                "preferred_language": "English",
            },
            "exclude_course_ids": [1, 2],
            "top_k": 10,
            "content_weight": 0.60,
            "collaborative_weight": 0.40,
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["cold_start"] is False
    assert data["algorithm_used"] == "HYBRID"
    assert data["weights"] == {"content": 0.6, "collaborative": 0.4}
    ids = [item["course_id"] for item in data["recommendations"]]
    assert 1 not in ids and 2 not in ids
    assert len(ids) == 10


def test_learning_path_generation():
    resp = client.post(
        "/ml/learning-path",
        json={
            "career_goal": "Data Analyst",
            "current_skills": ["Python"],
            "completed_course_ids": [1],
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["career_goal"] == "Data Analyst"
    assert data["total_steps"] >= 6
    assert data["estimated_total_hours"] > 0
    assert data["steps"][0]["status"] == "COMPLETED"
    assert len(data["steps"][0]["courses"]) >= 1


def test_evaluation_metrics_computed():
    report = evaluate_models(k=5)
    assert report["evaluated_users"] >= 10
    assert len(report["models"]) == 3
    for model in report["models"]:
        for metric in ("precision_at_k", "recall_at_k", "f1_score", "map_at_k", "ndcg_at_k", "rmse", "mae"):
            assert metric in model
            assert model[metric] >= 0.0

    api_resp = client.get("/ml/evaluate?k=5")
    assert api_resp.status_code == 200
    assert len(api_resp.json()["models"]) == 3
