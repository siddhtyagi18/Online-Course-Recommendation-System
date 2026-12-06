"""Preprocessing utilities for course texts, student profiles, and user-item matrices."""

from __future__ import annotations

import re
from typing import Any, Dict, Iterable, List, Tuple

import numpy as np
import pandas as pd


INTERACTION_WEIGHTS: Dict[str, float] = {
    "VIEW": 1.0,
    "LIKE": 2.0,
    "SAVE": 2.5,
    "ENROLL": 3.0,
    "COMPLETE": 3.5,
}


def clean_text(text: str | None) -> str:
    """Normalize text for TF-IDF vectorization."""
    if not text:
        return ""
    normalized = re.sub(r"[^a-zA-Z0-9+#.\s-]", " ", text.lower())
    return re.sub(r"\s+", " ", normalized).strip()


def _join_tokens(items: Iterable[str] | str | None) -> str:
    if items is None:
        return ""
    if isinstance(items, str):
        return items
    return " ".join(str(item) for item in items if item)


def build_course_document(course: Dict[str, Any]) -> str:
    """Build a weighted text representation of a course from title, skills, category, tags, and description."""
    title = str(course.get("title") or "")
    category = str(course.get("category") or "")
    difficulty = str(course.get("difficulty") or "")
    description = str(course.get("description") or "")
    skills = _join_tokens(course.get("skills"))
    tags = _join_tokens(course.get("tags"))

    # Repeat high-signal fields so domain, skills, and title carry higher TF-IDF weight.
    raw = " ".join([
        title, title,
        category, category,
        skills, skills, skills,
        tags, tags,
        difficulty,
        description,
    ])
    return clean_text(raw)


def build_user_query_document(profile: Dict[str, Any]) -> str:
    """Build a student preference query document from domains, skills, career goal, and preferences."""
    domains = _join_tokens(profile.get("interested_domains"))
    skills = _join_tokens(profile.get("current_skills"))
    goal = str(profile.get("career_goal") or "")
    difficulty = str(profile.get("preferred_difficulty") or "")
    education = str(profile.get("education_level") or "")

    raw = " ".join([
        domains, domains, domains,
        goal, goal, goal,
        skills, skills,
        difficulty,
        education,
    ])
    return clean_text(raw)


def parse_preferred_max_hours(preferred_duration: str | None) -> int | None:
    """Parse human-readable duration preference like 'Short (<15h)', 'Medium (15-30h)', or '25'."""
    if not preferred_duration:
        return None
    text = preferred_duration.lower().strip()
    if "short" in text:
        return 15
    if "medium" in text:
        return 30
    if "long" in text or "intensive" in text:
        return 100
    digits = re.findall(r"\d+", text)
    return int(digits[-1]) if digits else None


def build_interaction_matrix(
    interactions: List[Dict[str, Any]],
    course_ids: List[int],
) -> Tuple[pd.DataFrame, pd.DataFrame]:
    """
    Build user-item implicit affinity matrix and explicit rating matrix.

    Returns:
        (affinity_matrix, rating_matrix) indexed by user_id with columns = course_ids.
    """
    if not interactions or not course_ids:
        empty = pd.DataFrame(columns=course_ids, dtype=float)
        return empty, empty.copy()

    rows: Dict[int, Dict[int, float]] = {}
    rating_rows: Dict[int, Dict[int, float]] = {}

    for item in interactions:
        uid = int(item["user_id"])
        cid = int(item["course_id"])
        if cid not in course_ids:
            continue
        action = str(item.get("action") or item.get("interaction_type") or "VIEW").upper()
        base_weight = INTERACTION_WEIGHTS.get(action, 1.0)
        rating = item.get("rating")
        if rating is not None:
            rating_val = float(rating)
            rating_rows.setdefault(uid, {})[cid] = rating_val
            score = base_weight + (rating_val / 5.0) * 2.0
        else:
            score = base_weight

        user_map = rows.setdefault(uid, {})
        user_map[cid] = max(user_map.get(cid, 0.0), score)

    if not rows:
        empty = pd.DataFrame(columns=course_ids, dtype=float)
        return empty, empty.copy()

    affinity_df = pd.DataFrame.from_dict(rows, orient="index").reindex(columns=course_ids, fill_value=0.0).fillna(0.0)
    rating_df = pd.DataFrame.from_dict(rating_rows, orient="index").reindex(columns=course_ids).astype(float)
    return affinity_df.sort_index(), rating_df.sort_index()
