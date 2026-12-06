-- CourseWise AI: Sample Seed Data (10 Domains, 25 Courses, Skills, Users, Interactions)

-- Categories (10 required domains)
INSERT INTO categories (id, name, slug, description) VALUES
(1, 'Data Science', 'data-science', 'Statistical analysis, data wrangling, exploratory modeling, and end-to-end data pipelines.'),
(2, 'Machine Learning', 'machine-learning', 'Supervised and unsupervised learning, feature engineering, and model evaluation.'),
(3, 'Artificial Intelligence', 'artificial-intelligence', 'Deep learning, NLP, LLMs, computer vision, and intelligent agents.'),
(4, 'Web Development', 'web-development', 'Modern frontend frameworks, RESTful backends, and full-stack architecture.'),
(5, 'Java Programming', 'java-programming', 'Core Java, OOP, Spring Boot, microservices, and enterprise backend systems.'),
(6, 'Python Programming', 'python-programming', 'Python fundamentals, scripting, FastAPI, automation, and clean software design.'),
(7, 'Data Analytics', 'data-analytics', 'Business intelligence, SQL analytics, Excel, Tableau, and Power BI dashboards.'),
(8, 'Cybersecurity', 'cybersecurity', 'Network defense, ethical hacking, OWASP security, and cloud threat analysis.'),
(9, 'Cloud Computing', 'cloud-computing', 'AWS, Docker, Kubernetes, CI/CD pipelines, and scalable infrastructure.'),
(10, 'Database Management', 'database-management', 'PostgreSQL, schema normalization, indexing, query tuning, and transactions.')
ON CONFLICT (id) DO NOTHING;

-- Skills
INSERT INTO skills (id, name, domain) VALUES
(1, 'Python', 'Python Programming'),
(2, 'Pandas', 'Data Science'),
(3, 'NumPy', 'Data Science'),
(4, 'Scikit-learn', 'Machine Learning'),
(5, 'SQL', 'Database Management'),
(6, 'PostgreSQL', 'Database Management'),
(7, 'Data Visualization', 'Data Analytics'),
(8, 'Power BI', 'Data Analytics'),
(9, 'Excel', 'Data Analytics'),
(10, 'Statistics', 'Data Science'),
(11, 'Machine Learning', 'Machine Learning'),
(12, 'Deep Learning', 'Artificial Intelligence'),
(13, 'NLP', 'Artificial Intelligence'),
(14, 'LLMs', 'Artificial Intelligence'),
(15, 'FastAPI', 'Python Programming'),
(16, 'React', 'Web Development'),
(17, 'JavaScript', 'Web Development'),
(18, 'Tailwind CSS', 'Web Development'),
(19, 'HTML & CSS', 'Web Development'),
(20, 'Java', 'Java Programming'),
(21, 'Spring Boot', 'Java Programming'),
(22, 'REST APIs', 'Web Development'),
(23, 'Docker', 'Cloud Computing'),
(24, 'Kubernetes', 'Cloud Computing'),
(25, 'AWS', 'Cloud Computing'),
(26, 'Network Security', 'Cybersecurity'),
(27, 'OWASP', 'Cybersecurity'),
(28, 'Ethical Hacking', 'Cybersecurity'),
(29, 'TF-IDF & Search', 'Machine Learning'),
(30, 'Database Design', 'Database Management')
ON CONFLICT (id) DO NOTHING;

-- Courses (25 realistic courses across all 10 domains; safe internal preview links)
INSERT INTO courses (id, title, description, instructor, platform, category_id, difficulty, duration_hours, price, rating, enrollment_count, course_url, thumbnail_url, language, tags) VALUES
(1, 'Python Fundamentals for Beginners', 'Master variables, control flow, functions, data structures, and file handling in Python with practical exercises.', 'Dr. Ananya Sharma', 'CourseWise Academy', 6, 'Beginner', 18, 0.00, 4.80, 14200, '#course-1', '/thumbnails/python.svg', 'English', 'python,programming,fundamentals,beginner,scripting'),
(2, 'NumPy and Pandas for Data Analysis', 'Learn vectorized computing, DataFrame manipulation, cleaning messy datasets, and exploratory analysis.', 'Vikram Patel', 'DataCamp Studio', 1, 'Beginner', 16, 29.99, 4.75, 9800, '#course-2', '/thumbnails/data-science.svg', 'English', 'numpy,pandas,python,data cleaning,data science'),
(3, 'Applied Statistics for Data Science', 'Build a strong foundation in probability, hypothesis testing, distributions, confidence intervals, and A/B testing.', 'Prof. Meera Nair', 'edX OpenTrack', 1, 'Intermediate', 22, 39.99, 4.70, 7650, '#course-3', '/thumbnails/data-science.svg', 'English', 'statistics,probability,ab testing,data science,analytics'),
(4, 'SQL Mastery for Analytics and Engineering', 'Write complex joins, window functions, CTEs, and analytical queries on real relational datasets.', 'Rohan Kulkarni', 'CourseWise Academy', 10, 'Beginner', 14, 0.00, 4.85, 16500, '#course-4', '/thumbnails/database.svg', 'English', 'sql,postgresql,queries,analytics,database'),
(5, 'Excel and Business Data Modeling', 'Use pivot tables, lookup formulas, Power Query, and financial modeling to analyze business KPIs.', 'Neha Verma', 'SkillBridge', 7, 'Beginner', 12, 19.99, 4.60, 11300, '#course-5', '/thumbnails/analytics.svg', 'English', 'excel,kpi,spreadsheets,data analyst,business intelligence'),
(6, 'Data Visualization & Storytelling with Power BI', 'Design executive dashboards, DAX measures, and compelling visual narratives in Power BI.', 'Siddharth Rao', 'AnalyticsHub', 7, 'Intermediate', 20, 44.99, 4.78, 8900, '#course-6', '/thumbnails/analytics.svg', 'English', 'power bi,dashboards,visualization,dax,data analyst'),
(7, 'Machine Learning Fundamentals with Scikit-learn', 'Implement regression, classification, clustering, cross-validation, and feature pipelines in Python.', 'Dr. Arjun Menon', 'Coursera Partner', 2, 'Intermediate', 32, 49.99, 4.90, 18400, '#course-7', '/thumbnails/ml.svg', 'English', 'machine learning,scikit-learn,regression,classification,python'),
(8, 'Recommender Systems & Information Retrieval', 'Build TF-IDF content-based, collaborative filtering, and hybrid ranking pipelines evaluated with NDCG and MAP.', 'Dr. Kavita Iyer', 'CourseWise Academy', 2, 'Advanced', 26, 59.99, 4.88, 5400, '#course-8', '/thumbnails/ml.svg', 'English', 'recommender systems,tf-idf,cosine similarity,collaborative filtering,ml'),
(9, 'Deep Learning & Neural Networks', 'Understand backpropagation, CNNs, regularization, and optimization architectures from scratch.', 'Dr. Elena Rostova', 'DeepAI Labs', 3, 'Intermediate', 38, 64.99, 4.85, 13100, '#course-9', '/thumbnails/ai.svg', 'English', 'deep learning,neural networks,ai,backpropagation,cnn'),
(10, 'Natural Language Processing & LLM Engineering', 'Explore transformers, embeddings, RAG architectures, prompt engineering, and text classification.', 'Marcus Chen', 'DeepAI Labs', 3, 'Advanced', 34, 69.99, 4.87, 9200, '#course-10', '/thumbnails/ai.svg', 'English', 'nlp,llm,transformers,ai,embeddings'),
(11, 'Modern React, Tailwind CSS & Vite', 'Build responsive SaaS frontends using React hooks, React Router, Axios, Recharts, and Tailwind CSS.', 'Priya Deshmukh', 'FrontendForge', 4, 'Intermediate', 24, 34.99, 4.82, 15200, '#course-11', '/thumbnails/web.svg', 'English', 'react,tailwind,vite,javascript,frontend,web development'),
(12, 'HTML, CSS & Modern JavaScript Essentials', 'Learn semantic HTML5, Flexbox, Grid, ES6+ JavaScript, async/await, and DOM manipulation.', 'Kabir Joshi', 'CourseWise Academy', 4, 'Beginner', 20, 0.00, 4.72, 21000, '#course-12', '/thumbnails/web.svg', 'English', 'html,css,javascript,frontend,beginner,web development'),
(13, 'Core Java & Object-Oriented Design', 'Master OOP principles, collections, generics, streams, exception handling, and multithreading in Java.', 'Suresh Babu', 'JavaCraft', 5, 'Beginner', 28, 29.99, 4.76, 13800, '#course-13', '/thumbnails/java.svg', 'English', 'java,oop,collections,streams,backend'),
(14, 'Spring Boot 3, Spring Security & JWT APIs', 'Build production REST APIs with Spring Boot, Spring Data JPA, PostgreSQL, BCrypt, and stateless JWT auth.', 'Aditya Kapoor', 'JavaCraft', 5, 'Intermediate', 35, 54.99, 4.91, 11900, '#course-14', '/thumbnails/java.svg', 'English', 'spring boot,java,spring security,jwt,rest api,jpa'),
(15, 'FastAPI Microservices for AI & Data Apps', 'Build high-performance Python APIs with FastAPI, Pydantic validation, async endpoints, and ML serving.', 'Nikhil Verma', 'CourseWise Academy', 6, 'Intermediate', 18, 39.99, 4.79, 7100, '#course-15', '/thumbnails/python.svg', 'English', 'fastapi,python,api,microservices,ml deployment'),
(16, 'PostgreSQL Internals, Indexing & Tuning', 'Master schema normalization, B-tree/GIN indexes, EXPLAIN ANALYZE, transactions, and concurrency.', 'Deepak Malhotra', 'DBMasters', 10, 'Intermediate', 22, 44.99, 4.81, 6800, '#course-16', '/thumbnails/database.svg', 'English', 'postgresql,indexing,normalization,performance,database'),
(17, 'Docker & Kubernetes for Developers', 'Containerize multi-service applications with Docker Compose and deploy workloads to Kubernetes clusters.', 'Hannah Abbott', 'CloudNative Academy', 9, 'Intermediate', 25, 49.99, 4.84, 10400, '#course-17', '/thumbnails/cloud.svg', 'English', 'docker,kubernetes,containers,devops,cloud'),
(18, 'AWS Cloud Practitioner & Architecture', 'Understand EC2, S3, RDS PostgreSQL, IAM, VPC networking, and serverless deployment on AWS.', 'Rajesh Nair', 'CloudNative Academy', 9, 'Beginner', 24, 39.99, 4.74, 14600, '#course-18', '/thumbnails/cloud.svg', 'English', 'aws,cloud computing,iam,rds,architecture'),
(19, 'Cybersecurity Foundations & Network Defense', 'Learn TCP/IP security, firewalls, cryptography essentials, threat modeling, and incident response.', 'Col. Sameer Khan', 'SecureNet', 8, 'Beginner', 20, 29.99, 4.69, 8700, '#course-19', '/thumbnails/security.svg', 'English', 'cybersecurity,network security,cryptography,defense'),
(20, 'Web Application Security & OWASP Top 10', 'Identify and prevent SQL injection, XSS, CSRF, broken authentication, and insecure API exposure.', 'Tanya Gupta', 'SecureNet', 8, 'Intermediate', 18, 49.99, 4.86, 7300, '#course-20', '/thumbnails/security.svg', 'English', 'owasp,web security,ethical hacking,appsec,cybersecurity'),
(21, 'End-to-End Data Science Capstone Projects', 'Build deployable churn prediction, customer segmentation, and forecasting pipelines from raw data.', 'Dr. Ananya Sharma', 'DataCamp Studio', 1, 'Advanced', 30, 59.99, 4.83, 6200, '#course-21', '/thumbnails/data-science.svg', 'English', 'data science,capstone,pandas,scikit-learn,forecasting'),
(22, 'Full-Stack Java & React SaaS Engineering', 'Connect React + Vite frontends to Spring Boot REST APIs and deploy to Vercel and Render.', 'Aditya Kapoor', 'FrontendForge', 4, 'Advanced', 40, 69.99, 4.89, 5900, '#course-22', '/thumbnails/web.svg', 'English', 'full stack,react,spring boot,java,deployment'),
(23, 'Feature Engineering & Model Evaluation', 'Improve ML accuracy using cross-validation, hyperparameter tuning, SHAP explainability, and error metrics.', 'Dr. Arjun Menon', 'Coursera Partner', 2, 'Intermediate', 20, 44.99, 4.77, 6500, '#course-23', '/thumbnails/ml.svg', 'English', 'feature engineering,evaluation,machine learning,rmse,ndcg'),
(24, 'Generative AI Agents & Tool Use', 'Design autonomous LLM workflows, structured outputs, memory, and safety guardrails.', 'Marcus Chen', 'DeepAI Labs', 3, 'Advanced', 24, 64.99, 4.82, 5100, '#course-24', '/thumbnails/ai.svg', 'English', 'ai agents,generative ai,llm,python,workflows'),
(25, 'Python Automation & Data Scraping', 'Automate repetitive tasks, parse APIs, clean CSV/JSON feeds, and build scheduled data collectors.', 'Vikram Patel', 'SkillBridge', 6, 'Beginner', 14, 0.00, 4.65, 9400, '#course-25', '/thumbnails/python.svg', 'Hindi', 'python,automation,scripting,data collection')
ON CONFLICT (id) DO NOTHING;

-- Course Skills Mapping
INSERT INTO course_skills (course_id, skill_id) VALUES
(1, 1), (2, 1), (2, 2), (2, 3), (3, 10), (4, 5), (4, 6),
(5, 9), (5, 7), (6, 8), (6, 7), (6, 5),
(7, 1), (7, 4), (7, 11), (8, 11), (8, 29), (8, 4),
(9, 12), (9, 1), (10, 13), (10, 14), (10, 12),
(11, 16), (11, 17), (11, 18), (12, 19), (12, 17),
(13, 20), (14, 20), (14, 21), (14, 22), (14, 6),
(15, 1), (15, 15), (15, 22), (16, 5), (16, 6), (16, 30),
(17, 23), (17, 24), (18, 25), (19, 26), (20, 27), (20, 28),
(21, 1), (21, 2), (21, 4), (22, 16), (22, 21), (22, 22),
(23, 4), (23, 11), (24, 14), (24, 1), (25, 1)
ON CONFLICT (course_id, skill_id) DO NOTHING;

-- Synchronize BIGSERIAL sequences after explicit ID inserts
SELECT setval(pg_get_serial_sequence('categories', 'id'), COALESCE(MAX(id), 1)) FROM categories;
SELECT setval(pg_get_serial_sequence('skills', 'id'), COALESCE(MAX(id), 1)) FROM skills;
SELECT setval(pg_get_serial_sequence('courses', 'id'), COALESCE(MAX(id), 1)) FROM courses;
