# CourseWise AI — Intelligent Online Course Recommendation System

CourseWise AI is a full-stack, AI-powered online course recommendation platform combining **React + Vite + Tailwind CSS**, **Spring Boot + Spring Security + JWT**, **PostgreSQL**, and a **Python FastAPI Machine Learning Service** implementing TF-IDF Content-Based Filtering, User-Item Collaborative Filtering, and Hybrid Recommendation with offline metric evaluation.

---

## Project Structure

```text
coursewise-ai/
├── frontend/                  # React 18 + Vite + Tailwind CSS + Recharts + Axios
├── backend/                   # Spring Boot 3 + Spring Security + JWT + Spring Data JPA
├── ml-service/                # Python FastAPI + Scikit-learn + Pandas + NumPy
│   ├── app/                   # FastAPI entrypoint & Pydantic schemas
│   ├── datasets/              # Sample 25 courses & interaction benchmark data
│   ├── models/                # Model artifact directory
│   ├── preprocessing.py       # Text normalization & user-item affinity matrix
│   ├── recommendation.py      # Hybrid TF-IDF + Collaborative + Learning Path engine
│   ├── evaluation.py          # Precision@K, Recall@K, F1, MAP@K, NDCG@K, RMSE, MAE
│   └── requirements.txt
├── database/
│   ├── schema.sql             # 13 normalized PostgreSQL tables + constraints + indexes
│   └── seed.sql               # 10 domains, 30 skills, 25 sample courses
├── ARCHITECTURE.md            # System architecture, ER diagram & phased roadmap
├── docker-compose.yml         # Local PostgreSQL + ML Service + Backend orchestration
└── render.yaml                # Render Blueprint for DB, ML Service & Spring Boot API
```

---

## Quick Start (Local Development)

### 1. Python ML Service (Port `8000`)
```bash
cd coursewise-ai/ml-service
pip install -r requirements.txt
python -m pytest -v
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### 2. Spring Boot Backend (Port `8081`)
- **With PostgreSQL** (`database/schema.sql` + `database/seed.sql` or Hibernate auto-DDL + `DataInitializer`):
  ```bash
  cd coursewise-ai/backend
  mvn spring-boot:run
  ```
- **Local Dev Mode without local PostgreSQL installed** (H2 PostgreSQL-compatibility mode):
  ```bash
  cd coursewise-ai/backend
  mvn spring-boot:run -Dspring-boot.run.profiles=dev
  ```

### 3. React + Vite Frontend (Port `5173`)
```bash
cd coursewise-ai/frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### Demo Credentials
- **Student**: `student@coursewise.ai` / `Student@123`
- **Administrator**: `admin@coursewise.ai` / `Admin@123`

---

## Hybrid ML Recommendation & Evaluation Results

Offline evaluation on the held-out split (`K = 5`, 12 evaluated users, 38 train interactions, 24 test interactions, 25 courses):

| Model | Precision@5 | Recall@5 | F1 Score | MAP@5 | NDCG@5 | RMSE | MAE |
|---|---:|---:|---:|---:|---:|---:|---:|
| Content-Based Filtering | 0.2833 | 0.7083 | 0.4048 | 0.4840 | 0.5929 | 0.5131 | 0.4794 |
| Collaborative Filtering | 0.3000 | 0.7500 | 0.4286 | 0.5340 | 0.6337 | 0.3165 | 0.2662 |
| **Hybrid Recommendation (0.60 / 0.40)** | **0.3667** | **0.9167** | **0.5238** | **0.6417** | **0.7544** | **0.2476** | **0.2116** |

When a newly registered student has fewer than 2 interactions, the engine automatically switches to `CONTENT_BASED_COLD_START` (`1.00` content weight).

---

## REST API Endpoints

### Authentication & Profile
- `POST /api/auth/register` — Register student + initial preferences, returns JWT
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Current authenticated user summary
- `GET /api/users/profile` / `PUT /api/users/profile` — View or update profile & skills

### Courses & Categories
- `GET /api/courses` — Search & filter (`q`, `category`, `skill`, `difficulty`, `priceType`, `maxPrice`, `maxDuration`, `minRating`, `platform`, `language`, `sort`)
- `GET /api/courses/{id}` — Course details (logs `VIEW` interaction when authenticated)
- `POST /api/courses`, `PUT /api/courses/{id}`, `DELETE /api/courses/{id}` — Admin CRUD
- `GET /api/categories`, `POST /api/categories`, `DELETE /api/categories/{id}` — Category listing & Admin management

### Recommendations, Wishlist, Reviews & Progress
- `GET /api/recommendations` / `GET /api/recommendations/{userId}` / `POST /api/recommendations/refresh`
- `GET /api/learning-path` — Ordered career roadmap with matched courses
- `POST /api/wishlist/{courseId}`, `GET /api/wishlist`, `DELETE /api/wishlist/{courseId}`
- `POST /api/reviews`, `GET /api/reviews/{courseId}`, `DELETE /api/reviews/{reviewId}` (`ADMIN`)
- `POST /api/progress`, `GET /api/progress`
- `GET /api/dashboard/student` — Aggregated student dashboard metrics & charts

### Admin Analytics
- `GET /api/admin/dashboard` — Platform KPIs, popular courses, recent reviews
- `GET /api/admin/users` — Registered students overview
- `GET /api/admin/statistics` — Category stats + live ML evaluation metrics (`ml-service /ml/evaluate`)
- `GET /api/admin/reviews` — Review moderation list

---

## Deployment Guide

### Frontend (Vercel)
1. Import repository in Vercel with Root Directory `coursewise-ai/frontend`.
2. Build Command: `npm run build` • Output Directory: `dist`.
3. Set `VITE_API_URL=https://<your-render-backend>.onrender.com/api`.
4. `vercel.json` handles SPA client-side routing rewrites.

### Backend, ML Service & PostgreSQL (Render)
1. Connect your GitHub repository in Render using `coursewise-ai/render.yaml` (Blueprint).
2. Render provisions:
   - Managed PostgreSQL (`coursewise-db`)
   - Python FastAPI ML Service (`coursewise-ml-service`)
   - Spring Boot API (`coursewise-backend`)
3. Update `CORS_ORIGINS` on `coursewise-backend` to your production Vercel URL.
