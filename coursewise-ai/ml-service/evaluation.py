"""Offline evaluation suite comparing Content-Based, Collaborative, and Hybrid models."""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any, Dict, List, Sequence, Tuple

import numpy as np

from recommendation import HybridCourseRecommender

DATASETS_DIR = Path(__file__).resolve().parent / "datasets"


def load_default_datasets() -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]], List[Dict[str, Any]]]:
    """Load sample courses, user profiles, and interactions from datasets/."""
    with open(DATASETS_DIR / "sample_courses.json", "r", encoding="utf-8") as f:
        courses = json.load(f)
    with open(DATASETS_DIR / "sample_interactions.json", "r", encoding="utf-8") as f:
        payload = json.load(f)
    return courses, payload.get("users", []), payload.get("interactions", [])


def _precision_at_k(predicted: Sequence[int], relevant: set[int], k: int) -> float:
    top_k = predicted[:k]
    if not top_k:
        return 0.0
    hits = sum(1 for item in top_k if item in relevant)
    return hits / float(k)


def _recall_at_k(predicted: Sequence[int], relevant: set[int], k: int) -> float:
    if not relevant:
        return 0.0
    hits = sum(1 for item in predicted[:k] if item in relevant)
    return hits / float(len(relevant))


def _f1_score(precision: float, recall: float) -> float:
    if precision + recall == 0.0:
        return 0.0
    return (2.0 * precision * recall) / (precision + recall)


def _ap_at_k(predicted: Sequence[int], relevant: set[int], k: int) -> float:
    if not relevant:
        return 0.0
    hits = 0
    score = 0.0
    for idx, item in enumerate(predicted[:k], start=1):
        if item in relevant:
            hits += 1
            score += hits / float(idx)
    return score / float(min(len(relevant), k))


def _ndcg_at_k(predicted: Sequence[int], relevant: set[int], k: int) -> float:
    if not relevant:
        return 0.0
    dcg = 0.0
    for idx, item in enumerate(predicted[:k], start=1):
        if item in relevant:
            dcg += 1.0 / math.log2(idx + 1)
    ideal_hits = min(len(relevant), k)
    idcg = sum(1.0 / math.log2(idx + 1) for idx in range(1, ideal_hits + 1))
    return (dcg / idcg) if idcg > 0 else 0.0


def evaluate_models(
    courses: Sequence[Dict[str, Any]] | None = None,
    users: Sequence[Dict[str, Any]] | None = None,
    interactions: Sequence[Dict[str, Any]] | None = None,
    k: int = 5,
    content_weight: float = 0.60,
    collaborative_weight: float = 0.40,
) -> Dict[str, Any]:
    """
    Evaluate Content-Based, Collaborative, and Hybrid strategies using a per-user holdout split.

    Users with >= 4 interactions have their last 2 interactions held out for evaluation.
    """
    if courses is None or users is None or interactions is None:
        default_courses, default_users, default_interactions = load_default_datasets()
        courses = courses if courses is not None else default_courses
        users = users if users is not None else default_users
        interactions = interactions if interactions is not None else default_interactions

    user_profiles = {int(u["user_id"]): u for u in users}
    by_user: Dict[int, List[Dict[str, Any]]] = {}
    for row in interactions:
        by_user.setdefault(int(row["user_id"]), []).append(row)

    train_interactions: List[Dict[str, Any]] = []
    test_by_user: Dict[int, List[Dict[str, Any]]] = {}
    train_courses_by_user: Dict[int, set[int]] = {}

    for uid, rows in by_user.items():
        if len(rows) >= 4:
            split_idx = len(rows) - 2
            train_rows = rows[:split_idx]
            test_rows = rows[split_idx:]
            train_interactions.extend(train_rows)
            test_by_user[uid] = test_rows
            train_courses_by_user[uid] = {int(r["course_id"]) for r in train_rows}
        else:
            train_interactions.extend(rows)
            train_courses_by_user[uid] = {int(r["course_id"]) for r in rows}

    recommender = HybridCourseRecommender(
        courses=courses,
        interactions=train_interactions,
        content_weight=content_weight,
        collaborative_weight=collaborative_weight,
    )

    modes = [
        ("content", "Content-Based Filtering"),
        ("collaborative", "Collaborative Filtering"),
        ("hybrid", "Hybrid Recommendation"),
    ]

    results: List[Dict[str, Any]] = []
    for mode_key, label in modes:
        precisions, recalls, f1s, aps, ndcgs = [], [], [], [], []
        sq_errors, abs_errors = [], []

        for uid, test_rows in test_by_user.items():
            profile = user_profiles.get(uid, {})
            seen = list(train_courses_by_user.get(uid, set()))
            relevant = {int(r["course_id"]) for r in test_rows}

            rec_out = recommender.recommend(
                profile=profile,
                user_id=uid,
                top_k=k,
                exclude_completed_ids=seen,
                mode=mode_key,
            )
            predicted_ids = [int(item["course_id"]) for item in rec_out["recommendations"]]

            p = _precision_at_k(predicted_ids, relevant, k)
            r = _recall_at_k(predicted_ids, relevant, k)
            precisions.append(p)
            recalls.append(r)
            f1s.append(_f1_score(p, r))
            aps.append(_ap_at_k(predicted_ids, relevant, k))
            ndcgs.append(_ndcg_at_k(predicted_ids, relevant, k))

            content_scores = recommender.compute_content_scores(profile)
            for tr in test_rows:
                actual = tr.get("rating")
                if actual is None:
                    continue
                cid = int(tr["course_id"])
                c_idx = recommender.course_index.get(cid)
                c_pred = 3.5 + 1.5 * float(content_scores[c_idx]) if c_idx is not None else 4.0
                cf_pred = recommender.predict_rating(uid, cid)
                if mode_key == "content":
                    pred = c_pred
                elif mode_key == "collaborative":
                    pred = cf_pred
                else:
                    pred = content_weight * c_pred + collaborative_weight * cf_pred
                err = pred - float(actual)
                sq_errors.append(err * err)
                abs_errors.append(abs(err))

        results.append({
            "model": label,
            "mode": mode_key,
            "k": k,
            "precision_at_k": round(float(np.mean(precisions)) if precisions else 0.0, 4),
            "recall_at_k": round(float(np.mean(recalls)) if recalls else 0.0, 4),
            "f1_score": round(float(np.mean(f1s)) if f1s else 0.0, 4),
            "map_at_k": round(float(np.mean(aps)) if aps else 0.0, 4),
            "ndcg_at_k": round(float(np.mean(ndcgs)) if ndcgs else 0.0, 4),
            "rmse": round(float(math.sqrt(np.mean(sq_errors))) if sq_errors else 0.0, 4),
            "mae": round(float(np.mean(abs_errors)) if abs_errors else 0.0, 4),
        })

    return {
        "k": k,
        "evaluated_users": len(test_by_user),
        "total_courses": len(courses),
        "train_interactions": len(train_interactions),
        "test_interactions": sum(len(v) for v in test_by_user.values()),
        "weights": {"content": content_weight, "collaborative": collaborative_weight},
        "models": results,
    }


if __name__ == "__main__":
    print(json.dumps(evaluate_models(k=5), indent=2))
