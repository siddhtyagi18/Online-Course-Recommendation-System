"""FastAPI entrypoint for the CourseWise AI Hybrid Recommendation & Evaluation Service."""

from __future__ import annotations

import os
import sys
from pathlib import Path
from typing import Any, Dict

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

ML_ROOT = Path(__file__).resolve().parent.parent
if str(ML_ROOT) not in sys.path:
    sys.path.insert(0, str(ML_ROOT))

from app.schemas import EvaluateRequest, LearningPathRequest, RecommendRequest
from evaluation import evaluate_models, load_default_datasets
from recommendation import HybridCourseRecommender

app = FastAPI(
    title="CourseWise AI ML Service",
    description="Hybrid TF-IDF + Collaborative Filtering Course Recommendation Engine",
    version="1.0.0",
)

allowed_origins = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in allowed_origins if o.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root() -> Dict[str, Any]:
    return {
        "service": "coursewise-ml-service",
        "status": "UP",
        "docs": "/docs",
        "endpoints": [
            "GET /health",
            "POST /ml/recommend",
            "POST /ml/learning-path",
            "GET /ml/evaluate",
            "POST /ml/evaluate",
        ],
    }


@app.get("/health")
def health() -> Dict[str, Any]:
    courses, users, interactions = load_default_datasets()
    return {
        "status": "UP",
        "service": "coursewise-ml-service",
        "default_courses": len(courses),
        "default_users": len(users),
        "default_interactions": len(interactions),
    }


@app.post("/ml/recommend")
def recommend(req: RecommendRequest) -> Dict[str, Any]:
    default_courses, _, default_interactions = load_default_datasets()
    courses = [c.model_dump() for c in req.courses] if req.courses is not None else default_courses
    interactions = [i.model_dump() for i in req.interactions] if req.interactions is not None else default_interactions

    engine = HybridCourseRecommender(
        courses=courses,
        interactions=interactions,
        content_weight=req.content_weight,
        collaborative_weight=req.collaborative_weight,
    )
    return engine.recommend(
        profile=req.profile.model_dump(),
        user_id=req.profile.user_id,
        top_k=req.top_k,
        exclude_completed_ids=req.exclude_course_ids,
        content_weight=req.content_weight,
        collaborative_weight=req.collaborative_weight,
        mode=req.mode,
    )


@app.post("/ml/learning-path")
def learning_path(req: LearningPathRequest) -> Dict[str, Any]:
    default_courses, _, _ = load_default_datasets()
    courses = [c.model_dump() for c in req.courses] if req.courses is not None else default_courses
    engine = HybridCourseRecommender(courses=courses)
    return engine.generate_learning_path(
        career_goal=req.career_goal,
        current_skills=req.current_skills,
        completed_course_ids=req.completed_course_ids,
    )


@app.get("/ml/evaluate")
def evaluate_default(k: int = 5, content_weight: float = 0.60, collaborative_weight: float = 0.40) -> Dict[str, Any]:
    return evaluate_models(k=k, content_weight=content_weight, collaborative_weight=collaborative_weight)


@app.post("/ml/evaluate")
def evaluate_custom(req: EvaluateRequest) -> Dict[str, Any]:
    courses = [c.model_dump() for c in req.courses] if req.courses is not None else None
    interactions = [i.model_dump() for i in req.interactions] if req.interactions is not None else None
    return evaluate_models(
        courses=courses,
        users=req.users,
        interactions=interactions,
        k=req.k,
        content_weight=req.content_weight,
        collaborative_weight=req.collaborative_weight,
    )
