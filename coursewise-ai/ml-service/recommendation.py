"""Hybrid course recommendation engine and goal-based learning path generator."""

from __future__ import annotations

from typing import Any, Dict, List, Optional, Sequence, Tuple

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from preprocessing import (
    build_course_document,
    build_interaction_matrix,
    build_user_query_document,
    parse_preferred_max_hours,
)

CAREER_ROADMAPS: Dict[str, List[Dict[str, Any]]] = {
    "data analyst": [
        {"step": 1, "topic": "Python Fundamentals", "skills": ["Python"], "estimated_hours": 18},
        {"step": 2, "topic": "SQL & Relational Querying", "skills": ["SQL", "PostgreSQL"], "estimated_hours": 14},
        {"step": 3, "topic": "Excel & Business Data Modeling", "skills": ["Excel"], "estimated_hours": 12},
        {"step": 4, "topic": "Statistics & Hypothesis Testing", "skills": ["Statistics"], "estimated_hours": 22},
        {"step": 5, "topic": "NumPy and Pandas", "skills": ["NumPy", "Pandas"], "estimated_hours": 16},
        {"step": 6, "topic": "Data Visualization & Power BI", "skills": ["Data Visualization", "Power BI"], "estimated_hours": 20},
        {"step": 7, "topic": "Machine Learning Fundamentals", "skills": ["Machine Learning", "Scikit-learn"], "estimated_hours": 32},
    ],
    "data scientist": [
        {"step": 1, "topic": "Python Programming & Scripting", "skills": ["Python"], "estimated_hours": 18},
        {"step": 2, "topic": "NumPy, Pandas & Data Wrangling", "skills": ["NumPy", "Pandas"], "estimated_hours": 16},
        {"step": 3, "topic": "SQL for Analytical Workloads", "skills": ["SQL", "PostgreSQL"], "estimated_hours": 14},
        {"step": 4, "topic": "Applied Statistics & Probability", "skills": ["Statistics"], "estimated_hours": 22},
        {"step": 5, "topic": "Machine Learning with Scikit-learn", "skills": ["Machine Learning", "Scikit-learn"], "estimated_hours": 32},
        {"step": 6, "topic": "Feature Engineering & Model Evaluation", "skills": ["Scikit-learn", "Machine Learning"], "estimated_hours": 20},
        {"step": 7, "topic": "Deep Learning & End-to-End Capstones", "skills": ["Deep Learning", "Python"], "estimated_hours": 30},
    ],
    "machine learning engineer": [
        {"step": 1, "topic": "Python & Data Libraries", "skills": ["Python", "NumPy", "Pandas"], "estimated_hours": 18},
        {"step": 2, "topic": "Machine Learning Algorithms", "skills": ["Machine Learning", "Scikit-learn"], "estimated_hours": 32},
        {"step": 3, "topic": "Feature Engineering & Evaluation", "skills": ["Scikit-learn", "Machine Learning"], "estimated_hours": 20},
        {"step": 4, "topic": "Recommender Systems & Ranking", "skills": ["TF-IDF & Search", "Machine Learning"], "estimated_hours": 26},
        {"step": 5, "topic": "Deep Learning & Neural Networks", "skills": ["Deep Learning"], "estimated_hours": 38},
        {"step": 6, "topic": "ML API Serving with FastAPI & Docker", "skills": ["FastAPI", "Docker"], "estimated_hours": 22},
    ],
    "ai engineer": [
        {"step": 1, "topic": "Python Fundamentals", "skills": ["Python"], "estimated_hours": 18},
        {"step": 2, "topic": "Machine Learning Foundations", "skills": ["Machine Learning", "Scikit-learn"], "estimated_hours": 32},
        {"step": 3, "topic": "Deep Learning & Neural Networks", "skills": ["Deep Learning"], "estimated_hours": 38},
        {"step": 4, "topic": "NLP & Large Language Models", "skills": ["NLP", "LLMs"], "estimated_hours": 34},
        {"step": 5, "topic": "Generative AI Agents & FastAPI Serving", "skills": ["LLMs", "FastAPI"], "estimated_hours": 24},
    ],
    "full-stack java developer": [
        {"step": 1, "topic": "HTML, CSS & Modern JavaScript", "skills": ["HTML & CSS", "JavaScript"], "estimated_hours": 20},
        {"step": 2, "topic": "Modern React & Tailwind CSS", "skills": ["React", "Tailwind CSS"], "estimated_hours": 24},
        {"step": 3, "topic": "Core Java & OOP Design", "skills": ["Java"], "estimated_hours": 28},
        {"step": 4, "topic": "PostgreSQL & Schema Design", "skills": ["SQL", "PostgreSQL", "Database Design"], "estimated_hours": 22},
        {"step": 5, "topic": "Spring Boot, Security & JWT APIs", "skills": ["Spring Boot", "REST APIs"], "estimated_hours": 35},
        {"step": 6, "topic": "Full-Stack Deployment & Containers", "skills": ["Docker", "AWS"], "estimated_hours": 24},
    ],
    "cybersecurity analyst": [
        {"step": 1, "topic": "Network Defense & Cryptography", "skills": ["Network Security"], "estimated_hours": 20},
        {"step": 2, "topic": "Web Application Security & OWASP", "skills": ["OWASP", "Ethical Hacking"], "estimated_hours": 18},
        {"step": 3, "topic": "SQL & Database Security", "skills": ["SQL", "PostgreSQL"], "estimated_hours": 14},
        {"step": 4, "topic": "Cloud IAM & Architecture Security", "skills": ["AWS", "Docker"], "estimated_hours": 24},
    ],
    "cloud engineer": [
        {"step": 1, "topic": "AWS Cloud Foundations", "skills": ["AWS"], "estimated_hours": 24},
        {"step": 2, "topic": "Docker & Kubernetes Orchestration", "skills": ["Docker", "Kubernetes"], "estimated_hours": 25},
        {"step": 3, "topic": "PostgreSQL Operations & Tuning", "skills": ["PostgreSQL", "Database Design"], "estimated_hours": 22},
        {"step": 4, "topic": "Microservices & Security Hardening", "skills": ["FastAPI", "Spring Boot", "OWASP"], "estimated_hours": 24},
    ],
}


class HybridCourseRecommender:
    """Combines TF-IDF content similarity and user-item collaborative filtering."""

    def __init__(
        self,
        courses: Sequence[Dict[str, Any]],
        interactions: Sequence[Dict[str, Any]] | None = None,
        content_weight: float = 0.60,
        collaborative_weight: float = 0.40,
        min_interactions_for_cf: int = 2,
    ) -> None:
        self.courses: List[Dict[str, Any]] = [dict(c) for c in courses]
        self.interactions: List[Dict[str, Any]] = [dict(i) for i in (interactions or [])]
        self.content_weight = content_weight
        self.collaborative_weight = collaborative_weight
        self.min_interactions_for_cf = min_interactions_for_cf

        self.course_ids: List[int] = [int(c["id"]) for c in self.courses]
        self.course_index: Dict[int, int] = {cid: idx for idx, cid in enumerate(self.course_ids)}

        self.vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), min_df=1)
        if self.courses:
            corpus = [build_course_document(c) for c in self.courses]
            self.course_matrix = self.vectorizer.fit_transform(corpus)
        else:
            self.course_matrix = None

        self.affinity_df, self.rating_df = build_interaction_matrix(self.interactions, self.course_ids)
        if not self.affinity_df.empty and len(self.affinity_df) > 1:
            sim = cosine_similarity(self.affinity_df.values)
            np.fill_diagonal(sim, 0.0)
            self.user_sim_matrix = sim
            self.user_ids = list(self.affinity_df.index)
            self.user_pos = {uid: i for i, uid in enumerate(self.user_ids)}
        else:
            self.user_sim_matrix = np.zeros((0, 0), dtype=float)
            self.user_ids = []
            self.user_pos = {}

    def compute_content_scores(self, profile: Dict[str, Any]) -> np.ndarray:
        """Compute normalized content-based scores in [0, 1] for all courses."""
        if not self.courses or self.course_matrix is None:
            return np.zeros(0, dtype=float)

        query_doc = build_user_query_document(profile)
        if query_doc:
            query_vec = self.vectorizer.transform([query_doc])
            text_sim = cosine_similarity(query_vec, self.course_matrix).ravel()
        else:
            text_sim = np.zeros(len(self.courses), dtype=float)

        max_sim = float(np.max(text_sim)) if len(text_sim) else 0.0
        if max_sim > 0:
            text_sim = text_sim / max_sim

        pref_diff = str(profile.get("preferred_difficulty") or "").strip().lower()
        pref_lang = str(profile.get("preferred_language") or "").strip().lower()
        max_hours = parse_preferred_max_hours(profile.get("preferred_duration"))

        bonuses = np.zeros(len(self.courses), dtype=float)
        for idx, course in enumerate(self.courses):
            bonus = 0.0
            if pref_diff and pref_diff != "any":
                if str(course.get("difficulty") or "").strip().lower() == pref_diff:
                    bonus += 0.12
            if pref_lang:
                if str(course.get("language") or "").strip().lower() == pref_lang:
                    bonus += 0.06
            if max_hours is not None and int(course.get("duration_hours") or 0) <= max_hours:
                bonus += 0.05
            rating = float(course.get("rating") or 0.0)
            bonus += (rating / 5.0) * 0.07
            bonuses[idx] = bonus

        combined = 0.75 * text_sim + bonuses
        return np.clip(combined, 0.0, 1.0)

    def compute_collaborative_scores(
        self,
        user_id: Optional[int],
        k_neighbors: int = 5,
    ) -> Tuple[np.ndarray, bool]:
        """Compute user-user collaborative scores in [0, 1] and return whether CF signal was available."""
        n_courses = len(self.courses)
        if n_courses == 0 or user_id is None or user_id not in self.user_pos:
            return np.zeros(n_courses, dtype=float), False

        uidx = self.user_pos[user_id]
        user_history = self.affinity_df.iloc[uidx].values
        interaction_count = int(np.count_nonzero(user_history > 0))
        if interaction_count < self.min_interactions_for_cf or len(self.user_ids) < 2:
            return np.zeros(n_courses, dtype=float), False

        sims = self.user_sim_matrix[uidx]
        top_idx = np.argsort(sims)[::-1][:k_neighbors]
        top_sims = sims[top_idx]

        positive_mask = top_sims > 0
        if not np.any(positive_mask):
            return np.zeros(n_courses, dtype=float), False

        top_idx = top_idx[positive_mask]
        top_sims = top_sims[positive_mask]
        neighbor_matrix = self.affinity_df.values[top_idx]

        weighted_sum = top_sims @ neighbor_matrix
        denom = np.sum(np.abs(top_sims))
        scores = weighted_sum / denom if denom > 0 else np.zeros(n_courses, dtype=float)

        max_score = float(np.max(scores)) if len(scores) else 0.0
        if max_score <= 0:
            return np.zeros(n_courses, dtype=float), False

        return np.clip(scores / max_score, 0.0, 1.0), True

    def predict_rating(self, user_id: int, course_id: int, k_neighbors: int = 5) -> float:
        """Predict an explicit 1.0-5.0 rating for RMSE/MAE evaluation."""
        if course_id not in self.course_index:
            return 3.5
        course_fallback = float(self.courses[self.course_index[course_id]].get("rating") or 4.0)
        if user_id not in self.user_pos or self.rating_df.empty or course_id not in self.rating_df.columns:
            return course_fallback

        uidx = self.user_pos[user_id]
        user_ratings = self.rating_df.iloc[uidx].dropna()
        user_mean = float(user_ratings.mean()) if not user_ratings.empty else course_fallback

        sims = self.user_sim_matrix[uidx]
        neighbor_ratings = self.rating_df[course_id].values
        valid_mask = (sims > 0) & (~np.isnan(neighbor_ratings))
        if not np.any(valid_mask):
            return user_mean

        valid_indices = np.where(valid_mask)[0]
        sorted_valid = valid_indices[np.argsort(sims[valid_indices])[::-1][:k_neighbors]]
        w = sims[sorted_valid]
        r = neighbor_ratings[sorted_valid]
        pred = float(np.dot(w, r) / np.sum(w))
        return float(np.clip(pred, 1.0, 5.0))

    def recommend(
        self,
        profile: Dict[str, Any],
        user_id: Optional[int] = None,
        top_k: int = 10,
        exclude_completed_ids: Sequence[int] | None = None,
        content_weight: Optional[float] = None,
        collaborative_weight: Optional[float] = None,
        mode: str = "hybrid",
    ) -> Dict[str, Any]:
        """Generate top-K ranked course recommendations with scores and human-readable reasons."""
        if not self.courses:
            return {"algorithm_used": "NONE", "cold_start": True, "recommendations": []}

        w_content = self.content_weight if content_weight is None else float(content_weight)
        w_collab = self.collaborative_weight if collaborative_weight is None else float(collaborative_weight)
        total = w_content + w_collab
        if total > 0:
            w_content, w_collab = w_content / total, w_collab / total
        else:
            w_content, w_collab = 0.60, 0.40

        content_scores = self.compute_content_scores(profile)
        collab_scores, has_cf = self.compute_collaborative_scores(user_id)

        if mode == "content":
            effective_wc, effective_wcf, algo, cold_start = 1.0, 0.0, "CONTENT_BASED", not has_cf
        elif mode == "collaborative":
            if has_cf:
                effective_wc, effective_wcf, algo, cold_start = 0.0, 1.0, "COLLABORATIVE_FILTERING", False
            else:
                effective_wc, effective_wcf, algo, cold_start = 1.0, 0.0, "CONTENT_BASED_COLD_START", True
        else:
            if has_cf:
                effective_wc, effective_wcf, algo, cold_start = w_content, w_collab, "HYBRID", False
            else:
                effective_wc, effective_wcf, algo, cold_start = 1.0, 0.0, "CONTENT_BASED_COLD_START", True

        final_scores = effective_wc * content_scores + effective_wcf * collab_scores
        excluded = set(int(cid) for cid in (exclude_completed_ids or []))

        ranked_indices = np.argsort(final_scores)[::-1]
        recommendations: List[Dict[str, Any]] = []
        for idx in ranked_indices:
            course = self.courses[idx]
            cid = int(course["id"])
            if cid in excluded:
                continue

            c_score = float(round(float(content_scores[idx]), 4))
            cf_score = float(round(float(collab_scores[idx]), 4))
            h_score = float(round(float(final_scores[idx]), 4))

            reason = self._build_reason(course, profile, cf_score, cold_start)
            recommendations.append({
                "course_id": cid,
                "title": course.get("title"),
                "platform": course.get("platform"),
                "category": course.get("category"),
                "difficulty": course.get("difficulty"),
                "duration_hours": course.get("duration_hours"),
                "rating": course.get("rating"),
                "price": course.get("price"),
                "language": course.get("language"),
                "thumbnail_url": course.get("thumbnail_url"),
                "skills": course.get("skills", []),
                "content_score": c_score,
                "collaborative_score": cf_score,
                "recommendation_score": h_score,
                "reason": reason,
            })
            if len(recommendations) >= top_k:
                break

        return {
            "algorithm_used": algo,
            "cold_start": cold_start,
            "weights": {"content": round(effective_wc, 2), "collaborative": round(effective_wcf, 2)},
            "recommendations": recommendations,
        }

    def _build_reason(
        self,
        course: Dict[str, Any],
        profile: Dict[str, Any],
        cf_score: float,
        cold_start: bool,
    ) -> str:
        domains = [str(d).strip() for d in (profile.get("interested_domains") or []) if str(d).strip()]
        goal = str(profile.get("career_goal") or "").strip()
        course_cat = str(course.get("category") or "").strip()
        course_skills = [str(s) for s in (course.get("skills") or [])]

        matched_domains = [d for d in domains if d.lower() == course_cat.lower() or d.lower() in course_cat.lower()]
        parts: List[str] = []
        if matched_domains:
            parts.append(f"you are interested in {matched_domains[0]}")
        elif domains:
            parts.append(f"it aligns with your interest in {', '.join(domains[:2])}")

        if goal:
            parts.append(f"want to become a {goal}")

        if course_skills:
            parts.append(f"it covers {', '.join(course_skills[:3])}")

        if not cold_start and cf_score >= 0.45:
            parts.append("learners with similar goals rated it highly")

        if not parts:
            return f"Recommended based on high rating ({course.get('rating', 4.5)}) in {course_cat}."

        if len(parts) == 1:
            return f"Recommended because {parts[0]}."
        return "Recommended because " + ", ".join(parts[:-1]) + f", and {parts[-1]}."

    def generate_learning_path(
        self,
        career_goal: str,
        current_skills: Sequence[str] | None = None,
        completed_course_ids: Sequence[int] | None = None,
    ) -> Dict[str, Any]:
        """Generate an ordered multi-step learning roadmap tailored to the student's career goal."""
        goal_norm = (career_goal or "Data Analyst").strip().lower()
        roadmap = CAREER_ROADMAPS.get(goal_norm)
        if roadmap is None:
            for key, steps in CAREER_ROADMAPS.items():
                if key in goal_norm or goal_norm in key:
                    roadmap = steps
                    break
        if roadmap is None:
            roadmap = self._dynamic_roadmap_for_goal(career_goal)

        known_skills = {s.strip().lower() for s in (current_skills or []) if s}
        completed_set = {int(cid) for cid in (completed_course_ids or [])}

        steps_out: List[Dict[str, Any]] = []
        total_hours = 0

        for step in roadmap:
            step_skills = step["skills"]
            matched = self._match_courses_for_skills(step_skills, step["topic"])
            step_hours = sum(int(c["duration_hours"]) for c in matched[:1]) or int(step["estimated_hours"])
            total_hours += step_hours

            already_known = all(s.lower() in known_skills for s in step_skills)
            completed_here = any(int(c["id"]) in completed_set for c in matched)
            status = "COMPLETED" if completed_here else ("FAST_TRACK" if already_known else "RECOMMENDED")

            steps_out.append({
                "step": step["step"],
                "topic": step["topic"],
                "target_skills": step_skills,
                "estimated_hours": step_hours,
                "status": status,
                "courses": [
                    {
                        "course_id": int(c["id"]),
                        "title": c["title"],
                        "platform": c["platform"],
                        "difficulty": c["difficulty"],
                        "duration_hours": c["duration_hours"],
                        "rating": c["rating"],
                        "skills": c.get("skills", []),
                    }
                    for c in matched[:2]
                ],
            })

        return {
            "career_goal": career_goal or "Data Analyst",
            "total_steps": len(steps_out),
            "estimated_total_hours": total_hours,
            "steps": steps_out,
        }

    def _match_courses_for_skills(self, target_skills: Sequence[str], topic: str) -> List[Dict[str, Any]]:
        target_lower = {s.lower() for s in target_skills}
        scored: List[Tuple[float, Dict[str, Any]]] = []
        topic_words = set(topic.lower().split())

        for course in self.courses:
            c_skills = {str(s).lower() for s in (course.get("skills") or [])}
            overlap = len(target_lower & c_skills)
            title_words = set(str(course.get("title") or "").lower().split())
            title_overlap = len(topic_words & title_words)
            if overlap == 0 and title_overlap == 0:
                continue
            diff_order = {"beginner": 0.2, "intermediate": 0.1, "advanced": 0.0}.get(
                str(course.get("difficulty") or "").lower(), 0.0
            )
            score = overlap * 3.0 + title_overlap * 1.0 + float(course.get("rating") or 0.0) * 0.1 + diff_order
            scored.append((score, course))

        scored.sort(key=lambda item: item[0], reverse=True)
        return [item[1] for item in scored]

    def _dynamic_roadmap_for_goal(self, career_goal: str) -> List[Dict[str, Any]]:
        """Fallback dynamic roadmap using content-based search when career goal is custom."""
        recs = self.recommend({"career_goal": career_goal, "interested_domains": [career_goal]}, top_k=5)
        steps: List[Dict[str, Any]] = []
        for idx, rec in enumerate(recs["recommendations"], start=1):
            steps.append({
                "step": idx,
                "topic": rec["title"],
                "skills": rec.get("skills") or [rec.get("category") or "Core"],
                "estimated_hours": rec.get("duration_hours") or 20,
            })
        return steps
