<div align="center">

<!-- Animated SVG Hero Banner -->
<img src="docs/assets/hero-banner.svg" alt="CourseWise AI — Online Course Recommendation System" width="100%" />

<br/><br/>

<!-- Animated Typing SVG -->
<a href="https://github.com/siddhtyagi18/Online-Course-Recommendation-System">
  <img src="https://readme-typing-svg.demolab.com?font=Inter&weight=700&size=21&duration=3200&pause=900&color=38BDF8&center=true&vCenter=true&multiline=false&width=820&height=42&lines=Hybrid+TF-IDF+%2B+Collaborative+Filtering+Recommendation+Engine;Explainable+AI+Course+Matching+%26+Career+Learning+Paths;React+18+%2B+Spring+Boot+3+%2B+FastAPI+%2B+PostgreSQL+16;Plus+Core+Java+Swing+%2B+JDBC+%2B+Apache+Tomcat+Servlet+Suite" alt="Typing Animation" />
</a>

<br/>

<!-- Tech Stack Badges -->
<p>
  <img src="https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=0B1020" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-Frontend-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Spring_Boot-3.3.4-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot 3" />
  <img src="https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Scikit--Learn-1.5+-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white" alt="Scikit-Learn" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL 16" />
  <img src="https://img.shields.io/badge/Java-17%2B-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java" />
</p>

<p>
  <a href="#-live-architecture-flow"><img src="https://img.shields.io/badge/Architecture-Full_Stack-38BDF8?style=flat-square" alt="Architecture" /></a>
  <a href="#-hybrid-ml-engine--benchmarks"><img src="https://img.shields.io/badge/Hybrid_NDCG@5-0.7544-34D399?style=flat-square" alt="NDCG@5" /></a>
  <a href="#-quick-start"><img src="https://img.shields.io/badge/Docker-Compose_Ready-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker" /></a>
  <a href="#-cloud-deployment-vercel--render"><img src="https://img.shields.io/badge/Deploy-Vercel_%2B_Render-000000?style=flat-square&logo=vercel&logoColor=white" alt="Deploy" /></a>
</p>

</div>

---

> [!NOTE]
> This repository hosts **two complete implementations** of the **Online Course Recommendation System**:
> 1. **[CourseWise AI (`coursewise-ai/`)](coursewise-ai/README.md)** — Production full-stack AI platform (**React 18 + Spring Boot 3 + FastAPI Hybrid ML + PostgreSQL 16**).
> 2. **Core Java Desktop & Servlet Suite (`src/` & `servlet/`)** — Object-oriented **Java Swing + JDBC + Multithreading** desktop app and **Apache Tomcat Servlet** implementation.

---

## ⚡ Live Architecture Flow

<div align="center">
  <img src="docs/assets/architecture-flow.svg" alt="CourseWise AI Live Architecture Flow" width="100%" />
</div>

### How Recommendations Are Generated

```mermaid
flowchart LR
    A["Student Profile & Interactions"] --> B{"Interactions >= 2?"}
    B -- "No (Cold Start)" --> C["100% TF-IDF Content-Based"]
    B -- "Yes" --> D["Hybrid Blending: 0.60 Content + 0.40 Collab"]
    C --> E["Difficulty / Language / Duration Boost"]
    D --> E
    E --> F["Ranked Top-K Courses + Human-Readable Reason"]
```

---

## ✨ Platform Highlights

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🧠 Hybrid AI Recommendation Engine</h3>
      <ul>
        <li><b>TF-IDF Content Filtering</b> with n-grams (<code>1, 2</code>), cosine similarity, and profile boosts.</li>
        <li><b>User-Item Collaborative Filtering</b> weighted by <code>VIEW</code>, <code>LIKE</code>, <code>SAVE</code>, <code>COMPLETE</code>, and explicit ratings.</li>
        <li><b>Automatic Cold-Start Fallback</b> (<code>CONTENT_BASED_COLD_START</code>) for new learners.</li>
        <li><b>Explainable Match Reasons</b> + ordered <b>Career Learning Path</b> roadmaps.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🛡️ Enterprise Spring Boot & React SaaS</h3>
      <ul>
        <li><b>14 Responsive React Pages</b> with light/dark theme, Recharts analytics, wishlist, and progress tracking.</li>
        <li><b>Stateless JWT Security</b> (<code>jjwt 0.12.6</code>) + BCrypt password hashing + role guards (<code>STUDENT</code>, <code>ADMIN</code>).</li>
        <li><b>13-Table PostgreSQL Schema</b> with H2 dev-profile fallback when running without local Postgres.</li>
        <li><b>Admin Analytics Dashboard</b> consuming live offline evaluation metrics from FastAPI.</li>
      </ul>
    </td>
  </tr>
</table>

---

## 📊 Hybrid ML Engine & Benchmarks

Offline evaluation on the held-out benchmark split (`K = 5`, `12` evaluated users, `38` train interactions, `24` test interactions, `25` courses):

<div align="center">
  <img src="docs/assets/ml-metrics.svg" alt="Hybrid ML Evaluation Benchmark Chart" width="100%" />
</div>

<details>
<summary><b>📈 View Full Offline Evaluation Metrics Table (Precision@5, Recall@5, F1, MAP@5, NDCG@5, RMSE, MAE)</b></summary>

| Model | Precision@5 | Recall@5 | F1 Score | MAP@5 | NDCG@5 | RMSE | MAE |
|---|---:|---:|---:|---:|---:|---:|---:|
| Content-Based Filtering | `0.2833` | `0.7083` | `0.4048` | `0.4840` | `0.5929` | `0.5131` | `0.4794` |
| Collaborative Filtering | `0.3000` | `0.7500` | `0.4286` | `0.5340` | `0.6337` | `0.3165` | `0.2662` |
| **Hybrid Recommendation (`0.60 / 0.40`)** | **`0.3667`** | **`0.9167`** | **`0.5238`** | **`0.6417`** | **`0.7544`** | **`0.2476`** | **`0.2116`** |

</details>

---

## 🗂️ Repository Structure

```text
Online-Course-Recommendation-System/
├── coursewise-ai/                 # 🚀 Full-Stack AI Recommendation Platform
│   ├── frontend/                  # React 18 + Vite + Tailwind CSS + Recharts + Axios (14 pages)
│   ├── backend/                   # Spring Boot 3.3.4 + Spring Security + JWT + JPA (Java 17)
│   ├── ml-service/                # Python FastAPI + Scikit-learn + Pandas + NumPy (Vercel & Docker ready)
│   ├── database/                  # PostgreSQL 16 schema (13 tables) & seed data (10 domains, 25 courses)
│   ├── docker-compose.yml         # One-command Postgres + ML Service + Backend orchestration
│   ├── render.yaml                # Render Blueprint for DB, ML Service & Spring Boot API
│   └── ARCHITECTURE.md            # ER diagram, security matrix & phased roadmap
├── src/                           # ☕ Core Java Swing + JDBC + Multithreading App
│   ├── model/                     # Course.java, VideoCourse.java, TextCourse.java, Recommender.java
│   ├── service/                   # CourseService.java
│   ├── database/                  # CourseDAO.java, DBConnection.java
│   ├── exceptions/                # InvalidInputException.java
│   ├── threads/                   # CourseLoaderThread.java
│   └── ui/                        # MainGUI.java
├── servlet/StudentServletApp/     # 🌐 Apache Tomcat Servlet + JDBC Implementation
├── docs/assets/                   # 🎨 Animated SVG banners & benchmark visuals
└── vercel.json                    # ▲ Root Vercel monorepo config for CourseWise AI Frontend
```

---

## 🚀 Quick Start

### Option 1: Docker Compose (Backend + ML Service + PostgreSQL)

```bash
cd coursewise-ai
docker compose up --build
```

Then start the frontend:

```bash
cd coursewise-ai/frontend
npm ci
npm run dev
```

### Option 2: Run Each Service Locally

<details open>
<summary><b>1️⃣ Python FastAPI ML Service (Port 8000)</b></summary>

```bash
cd coursewise-ai/ml-service
pip install -r requirements.txt
python -m pytest -v
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

</details>

<details>
<summary><b>2️⃣ Spring Boot Backend API (Port 8081)</b></summary>

```bash
cd coursewise-ai/backend
# Zero-setup local dev mode (uses in-memory H2 in PostgreSQL compatibility mode):
mvn spring-boot:run -Dspring-boot.run.profiles=dev

# Or with PostgreSQL (schema.sql + seed.sql):
mvn spring-boot:run
```

</details>

<details>
<summary><b>3️⃣ React + Vite Frontend (Port 5173)</b></summary>

```bash
cd coursewise-ai/frontend
npm ci
npm run dev
```

Open **http://localhost:5173** and sign in with demo credentials:
- **Student:** `student@coursewise.ai` / `Student@123`
- **Admin:** `admin@coursewise.ai` / `Admin@123`

</details>

<details>
<summary><b>4️⃣ Core Java Swing Desktop App & Tomcat Servlet</b></summary>

```bash
# Compile & run Java Swing + JDBC GUI
javac -d bin -cp "bin;lib/*" src/**/*.java
cd bin && java ui.MainGUI
```

For the Apache Tomcat Servlet (`servlet/StudentServletApp/`):
1. Create the `online_courses` MySQL database and `courses` table (`id`, `name`, `category`, `difficulty`, `rating`, `duration`, `description`).
2. Deploy `servlet/StudentServletApp/` to Apache Tomcat and invoke `/StudentServletApp/add?name=Java&category=Programming&difficulty=Beginner&rating=4.5&duration=25&description=CoreJava`.

</details>

---

## 🔌 REST API & ML Endpoints

<details>
<summary><b>Click to expand Backend & ML Service API Reference</b></summary>

| Layer | Endpoint | Purpose |
|---|---|---|
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | Student registration, JWT login, current user |
| **Courses** | `GET /api/courses`, `GET /api/courses/{id}`, `GET /api/categories` | Multi-filter catalog search & `VIEW` interaction tracking |
| **AI & Learning** | `GET /api/recommendations`, `POST /api/recommendations/refresh`, `GET /api/learning-path` | Hybrid recommendations & career roadmap |
| **Engagement** | `POST /api/wishlist/{courseId}`, `POST /api/reviews`, `POST /api/progress`, `GET /api/dashboard/student` | Wishlist, ratings/reviews, progress & dashboard metrics |
| **Admin** | `GET /api/admin/dashboard`, `GET /api/admin/users`, `GET /api/admin/statistics` | KPIs, user overview & live ML evaluation |
| **ML Service** | `GET /health`, `POST /ml/recommend`, `POST /ml/learning-path`, `GET /ml/evaluate` | FastAPI hybrid inference & offline metrics |

</details>

---

## ☁️ Cloud Deployment (Vercel + Render)

| Service | Platform | Root Directory | Key Config |
|---|---|---|---|
| **Frontend** | Vercel | `coursewise-ai/frontend` *(or repo root `.`)* | Set `VITE_API_URL=https://<backend>.onrender.com/api`; SPA rewrites via [vercel.json](coursewise-ai/frontend/vercel.json) |
| **ML Service** | Vercel *(or Render)* | `coursewise-ai/ml-service` | FastAPI entrypoint [app/main.py](coursewise-ai/ml-service/app/main.py) + [vercel.json](coursewise-ai/ml-service/vercel.json) + [.python-version](coursewise-ai/ml-service/.python-version) |
| **Backend + DB + ML** | Render Blueprint | `coursewise-ai/` | One-click provisioning via [render.yaml](coursewise-ai/render.yaml) |

---

<div align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=0:0F172A,50:1E293B,100:38BDF8&height=110&section=footer" width="100%" alt="Footer Wave" />
</div>
