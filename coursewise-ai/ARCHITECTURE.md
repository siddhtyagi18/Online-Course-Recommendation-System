# CourseWise AI — System Architecture, Database Design & Development Roadmap

## 1. High-Level System Architecture

```mermaid
flowchart LR
    U["Student / Admin Browser"] -->|"HTTPS / REST + JWT"| FE["React + Vite + Tailwind CSS\n(frontend/)"]
    FE -->|"Axios REST Calls\n/api/*"| BE["Spring Boot 3 + Spring Security + JPA\n(backend/)"]
    BE -->|"JDBC / JPA"| DB[("PostgreSQL\n13 Normalized Tables")]
    BE -->|"HTTP REST\n/ml/recommend, /ml/learning-path, /ml/evaluate"| ML["Python FastAPI ML Engine\n(ml-service/)"]
    ML -->|"Reads / Trains on\nCourses & Interactions"| DB
```

### Module Responsibilities

| Module | Directory | Responsibility |
|---|---|---|
| **Frontend** | `coursewise-ai/frontend/` | Responsive SaaS UI (14 pages), light/dark theme, Recharts analytics, JWT auth context, Axios interceptors, role-based routes (`STUDENT`, `ADMIN`). |
| **Backend** | `coursewise-ai/backend/` | Spring Boot 3 REST API, BCrypt password hashing, stateless JWT security, JPA persistence, input validation, CORS, ML service orchestration, recommendation history logging. |
| **ML Service** | `coursewise-ai/ml-service/` | FastAPI microservice executing TF-IDF + Cosine Similarity content-based filtering, user-item collaborative filtering, configurable hybrid blending (`w_content=0.60`, `w_collab=0.40`), cold-start fallback, goal-based learning path generation, and offline metric evaluation (`Precision@K`, `Recall@K`, `F1@K`, `MAP@K`, `NDCG@K`, `RMSE`, `MAE`). |
| **Database** | `coursewise-ai/database/` | Normalized PostgreSQL 16 schema (`schema.sql`) and multi-domain seed dataset (`seed.sql`) across 10 technical domains. |

---

## 2. Hybrid AI Recommendation Pipeline

1. **Content-Based Filtering (`ml-service/recommendation.py`)**:
   - Builds a weighted document per course from `title`, `description`, `skills`, `category`, `difficulty`, and `tags`.
   - Builds a student query document from `interested_domains`, `current_skills`, `career_goal`, `preferred_difficulty`, `preferred_language`, and `education_level`.
   - Vectorizes with `TfidfVectorizer(stop_words="english", ngram_range=(1, 2))` and computes cosine similarity, boosted by difficulty/language/duration alignment.
2. **Collaborative Filtering (`ml-service/recommendation.py`)**:
   - Constructs a sparse user-course interaction matrix weighted by action type (`VIEW=1.0`, `LIKE=2.0`, `SAVE=2.5`, `COMPLETE=3.5`, plus explicit `rating` values `1..5`).
   - Computes user-user cosine similarity (`k` nearest neighbors) to predict affinity scores for unseen courses.
3. **Hybrid Blending & Cold-Start Fallback**:
   - `final_score = alpha * content_score + (1 - alpha) * collaborative_score` (default `alpha = 0.60`, configurable per request/environment).
   - If the student has fewer than `min_interactions` (default `2`) or no similar neighbors with unseen items, automatically falls back to `1.0 * content_score`.
   - Generates human-readable explanations referencing matched domains, skills, career goal, or similar learner activity.
4. **Offline Evaluation (`ml-service/evaluation.py`)**:
   - Splits interaction dataset into train/test per user (leave-last-N-out / stratified holdout).
   - Evaluates **Content-Based**, **Collaborative**, and **Hybrid** models side-by-side on `Precision@K`, `Recall@K`, `F1@K`, `MAP@K`, `NDCG@K`, `RMSE`, and `MAE`, and exposes live results via `GET /ml/evaluate` -> `GET /api/admin/statistics`.

---

## 3. Normalized PostgreSQL Database Design (13 Tables)

```mermaid
erDiagram
    users ||--o| user_profiles : "has"
    users ||--o{ user_skills : "possesses"
    skills ||--o{ user_skills : "mapped"
    categories ||--o{ courses : "groups"
    courses ||--o{ course_skills : "teaches"
    skills ||--o{ course_skills : "mapped"
    users ||--o{ user_interactions : "performs"
    courses ||--o{ user_interactions : "receives"
    users ||--o{ ratings : "submits"
    courses ||--o{ ratings : "receives"
    users ||--o{ reviews : "writes"
    courses ||--o{ reviews : "has"
    users ||--o{ wishlist : "saves"
    courses ||--o{ wishlist : "saved_in"
    users ||--o{ learning_progress : "tracks"
    courses ||--o{ learning_progress : "tracked_in"
    users ||--o{ recommendation_history : "receives"
    courses ||--o{ recommendation_history : "recommended_in"
```

---

## 4. Security & API Architecture

- **Stateless JWT**: `Authorization: Bearer <token>` signed with HMAC-SHA256 (`JWT_SECRET` env var), containing `sub` (email), `userId`, and `role` (`ROLE_STUDENT` or `ROLE_ADMIN`).
- **BCrypt**: `BCryptPasswordEncoder` (strength 10) hashes all passwords before persistence.
- **Authorization Matrix**:
  - Public: `/api/auth/register`, `/api/auth/login`, `GET /api/courses/**`, `GET /api/categories`, `GET /api/reviews/{courseId}`
  - Authenticated (`STUDENT` or `ADMIN`): `/api/auth/me`, `/api/users/profile`, `/api/recommendations/**`, `/api/wishlist/**`, `POST /api/reviews`, `/api/progress/**`, `/api/learning-path`
  - `ADMIN` only: `POST/PUT/DELETE /api/courses/**`, `/api/admin/**`, `DELETE /api/reviews/{id}`, category management
- **Standardized Error Payload**: `{ timestamp, status, error, message, path, validationErrors }`.

---

## 5. Phased Development Roadmap

| Phase | Scope | Verification Gate |
|---|---|---|
| **Phase 1** | System architecture, PostgreSQL schema (13 tables), sample dataset (10 domains), directory layout | SQL schema & seed syntax validated |
| **Phase 2** | Python FastAPI ML Service (`preprocessing.py`, `recommendation.py`, `evaluation.py`, `app/main.py`) | Pytest unit + endpoint + evaluation metric checks pass |
| **Phase 3** | Spring Boot Backend (JPA entities, JWT security, REST APIs, ML integration, validation) | `mvn test` passes + live API smoke test passes |
| **Phase 4** | React + Vite + Tailwind CSS Frontend (all 14 pages, Recharts, dark/light mode, Axios JWT) | `npm run build` passes with zero errors |
| **Phase 5** | Full-stack integration, Vercel/Render deployment configs, Docker Compose, README | All 3 services running and verified end-to-end |
