"""Pydantic request and response schemas for the CourseWise AI ML microservice."""

from __future__ import annotations

from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class CoursePayload(BaseModel):
    id: int
    title: str
    description: str = ""
    instructor: str = ""
    platform: str = ""
    category: str = ""
    difficulty: str = "Beginner"
    duration_hours: int = 10
    price: float = 0.0
    rating: float = 4.5
    enrollment_count: int = 0
    language: str = "English"
    thumbnail_url: Optional[str] = None
    skills: List[str] = Field(default_factory=list)
    tags: List[str] = Field(default_factory=list)


class InteractionPayload(BaseModel):
    user_id: int
    course_id: int
    action: str = "VIEW"
    rating: Optional[float] = None


class StudentProfilePayload(BaseModel):
    user_id: Optional[int] = None
    education_level: str = ""
    interested_domains: List[str] = Field(default_factory=list)
    current_skills: List[str] = Field(default_factory=list)
    career_goal: str = ""
    preferred_difficulty: str = "Any"
    preferred_duration: str = ""
    preferred_language: str = "English"


class RecommendRequest(BaseModel):
    profile: StudentProfilePayload
    courses: Optional[List[CoursePayload]] = None
    interactions: Optional[List[InteractionPayload]] = None
    exclude_course_ids: List[int] = Field(default_factory=list)
    top_k: int = Field(default=10, ge=1, le=50)
    content_weight: float = Field(default=0.60, ge=0.0, le=1.0)
    collaborative_weight: float = Field(default=0.40, ge=0.0, le=1.0)
    mode: str = Field(default="hybrid", pattern="^(hybrid|content|collaborative)$")


class LearningPathRequest(BaseModel):
    career_goal: str = "Data Analyst"
    current_skills: List[str] = Field(default_factory=list)
    completed_course_ids: List[int] = Field(default_factory=list)
    courses: Optional[List[CoursePayload]] = None


class EvaluateRequest(BaseModel):
    k: int = Field(default=5, ge=1, le=20)
    content_weight: float = Field(default=0.60, ge=0.0, le=1.0)
    collaborative_weight: float = Field(default=0.40, ge=0.0, le=1.0)
    courses: Optional[List[CoursePayload]] = None
    users: Optional[List[Dict[str, Any]]] = None
    interactions: Optional[List[InteractionPayload]] = None
