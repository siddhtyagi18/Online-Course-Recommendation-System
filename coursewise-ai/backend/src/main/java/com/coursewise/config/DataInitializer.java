package com.coursewise.config;

import com.coursewise.entity.*;
import com.coursewise.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Component
public class DataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final SkillRepository skillRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final UserSkillRepository userSkillRepository;
    private final UserInteractionRepository interactionRepository;
    private final RatingRepository ratingRepository;
    private final ReviewRepository reviewRepository;
    private final WishlistRepository wishlistRepository;
    private final LearningProgressRepository progressRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            CategoryRepository categoryRepository,
            SkillRepository skillRepository,
            CourseRepository courseRepository,
            UserRepository userRepository,
            UserProfileRepository profileRepository,
            UserSkillRepository userSkillRepository,
            UserInteractionRepository interactionRepository,
            RatingRepository ratingRepository,
            ReviewRepository reviewRepository,
            WishlistRepository wishlistRepository,
            LearningProgressRepository progressRepository,
            PasswordEncoder passwordEncoder) {
        this.categoryRepository = categoryRepository;
        this.skillRepository = skillRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.userSkillRepository = userSkillRepository;
        this.interactionRepository = interactionRepository;
        this.ratingRepository = ratingRepository;
        this.reviewRepository = reviewRepository;
        this.wishlistRepository = wishlistRepository;
        this.progressRepository = progressRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (categoryRepository.count() > 0 && userRepository.count() > 0) {
            return;
        }

        Map<String, Category> cats = seedCategories();
        Map<String, Skill> skills = seedSkills();
        List<Course> courses = seedCourses(cats, skills);
        seedUsersAndInteractions(courses, skills);
    }

    private Map<String, Category> seedCategories() {
        String[][] rows = {
                {"Data Science", "data-science", "Statistical analysis, data wrangling, exploratory modeling, and end-to-end data pipelines."},
                {"Machine Learning", "machine-learning", "Supervised and unsupervised learning, feature engineering, and model evaluation."},
                {"Artificial Intelligence", "artificial-intelligence", "Deep learning, NLP, LLMs, computer vision, and intelligent agents."},
                {"Web Development", "web-development", "Modern frontend frameworks, RESTful backends, and full-stack architecture."},
                {"Java Programming", "java-programming", "Core Java, OOP, Spring Boot, microservices, and enterprise backend systems."},
                {"Python Programming", "python-programming", "Python fundamentals, scripting, FastAPI, automation, and clean software design."},
                {"Data Analytics", "data-analytics", "Business intelligence, SQL analytics, Excel, Tableau, and Power BI dashboards."},
                {"Cybersecurity", "cybersecurity", "Network defense, ethical hacking, OWASP security, and cloud threat analysis."},
                {"Cloud Computing", "cloud-computing", "AWS, Docker, Kubernetes, CI/CD pipelines, and scalable infrastructure."},
                {"Database Management", "database-management", "PostgreSQL, schema normalization, indexing, query tuning, and transactions."}
        };
        Map<String, Category> map = new LinkedHashMap<>();
        for (String[] row : rows) {
            Category c = categoryRepository.findByNameIgnoreCase(row[0]).orElseGet(() -> {
                Category created = new Category();
                created.setName(row[0]);
                created.setSlug(row[1]);
                created.setDescription(row[2]);
                return categoryRepository.save(created);
            });
            map.put(row[0], c);
        }
        return map;
    }

    private Map<String, Skill> seedSkills() {
        String[][] rows = {
                {"Python", "Python Programming"}, {"Pandas", "Data Science"}, {"NumPy", "Data Science"},
                {"Scikit-learn", "Machine Learning"}, {"SQL", "Database Management"}, {"PostgreSQL", "Database Management"},
                {"Data Visualization", "Data Analytics"}, {"Power BI", "Data Analytics"}, {"Excel", "Data Analytics"},
                {"Statistics", "Data Science"}, {"Machine Learning", "Machine Learning"}, {"Deep Learning", "Artificial Intelligence"},
                {"NLP", "Artificial Intelligence"}, {"LLMs", "Artificial Intelligence"}, {"FastAPI", "Python Programming"},
                {"React", "Web Development"}, {"JavaScript", "Web Development"}, {"Tailwind CSS", "Web Development"},
                {"HTML & CSS", "Web Development"}, {"Java", "Java Programming"}, {"Spring Boot", "Java Programming"},
                {"REST APIs", "Web Development"}, {"Docker", "Cloud Computing"}, {"Kubernetes", "Cloud Computing"},
                {"AWS", "Cloud Computing"}, {"Network Security", "Cybersecurity"}, {"OWASP", "Cybersecurity"},
                {"Ethical Hacking", "Cybersecurity"}, {"TF-IDF & Search", "Machine Learning"}, {"Database Design", "Database Management"}
        };
        Map<String, Skill> map = new LinkedHashMap<>();
        for (String[] row : rows) {
            Skill s = skillRepository.findByNameIgnoreCase(row[0]).orElseGet(() -> {
                Skill created = new Skill();
                created.setName(row[0]);
                created.setDomain(row[1]);
                return skillRepository.save(created);
            });
            map.put(row[0], s);
        }
        return map;
    }

    private List<Course> seedCourses(Map<String, Category> cats, Map<String, Skill> skills) {
        if (courseRepository.count() > 0) {
            return courseRepository.findAll();
        }
        record CourseSeed(String title, String desc, String inst, String plat, String cat, String diff,
                          int hrs, double price, double rating, int enroll, String thumb, String lang,
                          String tags, String... skillNames) {}

        List<CourseSeed> defs = List.of(
                new CourseSeed("Python Fundamentals for Beginners", "Master variables, control flow, functions, data structures, and file handling in Python with practical exercises.", "Dr. Ananya Sharma", "CourseWise Academy", "Python Programming", "Beginner", 18, 0.0, 4.80, 14200, "/thumbnails/python.svg", "English", "python,programming,fundamentals,beginner", "Python"),
                new CourseSeed("NumPy and Pandas for Data Analysis", "Learn vectorized computing, DataFrame manipulation, cleaning messy datasets, and exploratory analysis.", "Vikram Patel", "DataCamp Studio", "Data Science", "Beginner", 16, 29.99, 4.75, 9800, "/thumbnails/data-science.svg", "English", "numpy,pandas,python,data science,data analyst", "Python", "Pandas", "NumPy"),
                new CourseSeed("Applied Statistics for Data Science", "Build a strong foundation in probability, hypothesis testing, distributions, confidence intervals, and A/B testing.", "Prof. Meera Nair", "edX OpenTrack", "Data Science", "Intermediate", 22, 39.99, 4.70, 7650, "/thumbnails/data-science.svg", "English", "statistics,probability,ab testing,data science,data analyst", "Statistics"),
                new CourseSeed("SQL Mastery for Analytics and Engineering", "Write complex joins, window functions, CTEs, and analytical queries on real relational datasets.", "Rohan Kulkarni", "CourseWise Academy", "Database Management", "Beginner", 14, 0.0, 4.85, 16500, "/thumbnails/database.svg", "English", "sql,postgresql,queries,analytics,data analyst", "SQL", "PostgreSQL"),
                new CourseSeed("Excel and Business Data Modeling", "Use pivot tables, lookup formulas, Power Query, and financial modeling to analyze business KPIs.", "Neha Verma", "SkillBridge", "Data Analytics", "Beginner", 12, 19.99, 4.60, 11300, "/thumbnails/analytics.svg", "English", "excel,kpi,spreadsheets,data analyst", "Excel", "Data Visualization"),
                new CourseSeed("Data Visualization & Storytelling with Power BI", "Design executive dashboards, DAX measures, and compelling visual narratives in Power BI.", "Siddharth Rao", "AnalyticsHub", "Data Analytics", "Intermediate", 20, 44.99, 4.78, 8900, "/thumbnails/analytics.svg", "English", "power bi,dashboards,visualization,dax,data analyst", "Power BI", "Data Visualization", "SQL"),
                new CourseSeed("Machine Learning Fundamentals with Scikit-learn", "Implement regression, classification, clustering, cross-validation, and feature pipelines in Python.", "Dr. Arjun Menon", "Coursera Partner", "Machine Learning", "Intermediate", 32, 49.99, 4.90, 18400, "/thumbnails/ml.svg", "English", "machine learning,scikit-learn,regression,classification,python", "Python", "Scikit-learn", "Machine Learning"),
                new CourseSeed("Recommender Systems & Information Retrieval", "Build TF-IDF content-based, collaborative filtering, and hybrid ranking pipelines evaluated with NDCG and MAP.", "Dr. Kavita Iyer", "CourseWise Academy", "Machine Learning", "Advanced", 26, 59.99, 4.88, 5400, "/thumbnails/ml.svg", "English", "recommender systems,tf-idf,cosine similarity,collaborative filtering", "Machine Learning", "TF-IDF & Search", "Scikit-learn"),
                new CourseSeed("Deep Learning & Neural Networks", "Understand backpropagation, CNNs, regularization, and optimization architectures from scratch.", "Dr. Elena Rostova", "DeepAI Labs", "Artificial Intelligence", "Intermediate", 38, 64.99, 4.85, 13100, "/thumbnails/ai.svg", "English", "deep learning,neural networks,ai,cnn", "Deep Learning", "Python"),
                new CourseSeed("Natural Language Processing & LLM Engineering", "Explore transformers, embeddings, RAG architectures, prompt engineering, and text classification.", "Marcus Chen", "DeepAI Labs", "Artificial Intelligence", "Advanced", 34, 69.99, 4.87, 9200, "/thumbnails/ai.svg", "English", "nlp,llm,transformers,ai,embeddings", "NLP", "LLMs", "Deep Learning"),
                new CourseSeed("Modern React, Tailwind CSS & Vite", "Build responsive SaaS frontends using React hooks, React Router, Axios, Recharts, and Tailwind CSS.", "Priya Deshmukh", "FrontendForge", "Web Development", "Intermediate", 24, 34.99, 4.82, 15200, "/thumbnails/web.svg", "English", "react,tailwind,vite,javascript,frontend", "React", "JavaScript", "Tailwind CSS"),
                new CourseSeed("HTML, CSS & Modern JavaScript Essentials", "Learn semantic HTML5, Flexbox, Grid, ES6+ JavaScript, async/await, and DOM manipulation.", "Kabir Joshi", "CourseWise Academy", "Web Development", "Beginner", 20, 0.0, 4.72, 21000, "/thumbnails/web.svg", "English", "html,css,javascript,frontend,beginner", "HTML & CSS", "JavaScript"),
                new CourseSeed("Core Java & Object-Oriented Design", "Master OOP principles, collections, generics, streams, exception handling, and multithreading in Java.", "Suresh Babu", "JavaCraft", "Java Programming", "Beginner", 28, 29.99, 4.76, 13800, "/thumbnails/java.svg", "English", "java,oop,collections,streams,backend", "Java"),
                new CourseSeed("Spring Boot 3, Spring Security & JWT APIs", "Build production REST APIs with Spring Boot, Spring Data JPA, PostgreSQL, BCrypt, and stateless JWT auth.", "Aditya Kapoor", "JavaCraft", "Java Programming", "Intermediate", 35, 54.99, 4.91, 11900, "/thumbnails/java.svg", "English", "spring boot,java,spring security,jwt,rest api", "Java", "Spring Boot", "REST APIs", "PostgreSQL"),
                new CourseSeed("FastAPI Microservices for AI & Data Apps", "Build high-performance Python APIs with FastAPI, Pydantic validation, async endpoints, and ML serving.", "Nikhil Verma", "CourseWise Academy", "Python Programming", "Intermediate", 18, 39.99, 4.79, 7100, "/thumbnails/python.svg", "English", "fastapi,python,api,microservices,ml deployment", "Python", "FastAPI", "REST APIs"),
                new CourseSeed("PostgreSQL Internals, Indexing & Tuning", "Master schema normalization, B-tree/GIN indexes, EXPLAIN ANALYZE, transactions, and concurrency.", "Deepak Malhotra", "DBMasters", "Database Management", "Intermediate", 22, 44.99, 4.81, 6800, "/thumbnails/database.svg", "English", "postgresql,indexing,normalization,database", "SQL", "PostgreSQL", "Database Design"),
                new CourseSeed("Docker & Kubernetes for Developers", "Containerize multi-service applications with Docker Compose and deploy workloads to Kubernetes clusters.", "Hannah Abbott", "CloudNative Academy", "Cloud Computing", "Intermediate", 25, 49.99, 4.84, 10400, "/thumbnails/cloud.svg", "English", "docker,kubernetes,containers,devops,cloud", "Docker", "Kubernetes"),
                new CourseSeed("AWS Cloud Practitioner & Architecture", "Understand EC2, S3, RDS PostgreSQL, IAM, VPC networking, and serverless deployment on AWS.", "Rajesh Nair", "CloudNative Academy", "Cloud Computing", "Beginner", 24, 39.99, 4.74, 14600, "/thumbnails/cloud.svg", "English", "aws,cloud computing,iam,rds,architecture", "AWS"),
                new CourseSeed("Cybersecurity Foundations & Network Defense", "Learn TCP/IP security, firewalls, cryptography essentials, threat modeling, and incident response.", "Col. Sameer Khan", "SecureNet", "Cybersecurity", "Beginner", 20, 29.99, 4.69, 8700, "/thumbnails/security.svg", "English", "cybersecurity,network security,cryptography", "Network Security"),
                new CourseSeed("Web Application Security & OWASP Top 10", "Identify and prevent SQL injection, XSS, CSRF, broken authentication, and insecure API exposure.", "Tanya Gupta", "SecureNet", "Cybersecurity", "Intermediate", 18, 49.99, 4.86, 7300, "/thumbnails/security.svg", "English", "owasp,web security,ethical hacking,cybersecurity", "OWASP", "Ethical Hacking"),
                new CourseSeed("End-to-End Data Science Capstone Projects", "Build deployable churn prediction, customer segmentation, and forecasting pipelines from raw data.", "Dr. Ananya Sharma", "DataCamp Studio", "Data Science", "Advanced", 30, 59.99, 4.83, 6200, "/thumbnails/data-science.svg", "English", "data science,capstone,pandas,scikit-learn", "Python", "Pandas", "Scikit-learn"),
                new CourseSeed("Full-Stack Java & React SaaS Engineering", "Connect React + Vite frontends to Spring Boot REST APIs and deploy to Vercel and Render.", "Aditya Kapoor", "FrontendForge", "Web Development", "Advanced", 40, 69.99, 4.89, 5900, "/thumbnails/web.svg", "English", "full stack,react,spring boot,java,deployment", "React", "Spring Boot", "REST APIs"),
                new CourseSeed("Feature Engineering & Model Evaluation", "Improve ML accuracy using cross-validation, hyperparameter tuning, SHAP explainability, and error metrics.", "Dr. Arjun Menon", "Coursera Partner", "Machine Learning", "Intermediate", 20, 44.99, 4.77, 6500, "/thumbnails/ml.svg", "English", "feature engineering,evaluation,machine learning,ndcg", "Scikit-learn", "Machine Learning"),
                new CourseSeed("Generative AI Agents & Tool Use", "Design autonomous LLM workflows, structured outputs, memory, and safety guardrails.", "Marcus Chen", "DeepAI Labs", "Artificial Intelligence", "Advanced", 24, 64.99, 4.82, 5100, "/thumbnails/ai.svg", "English", "ai agents,generative ai,llm,python", "LLMs", "Python"),
                new CourseSeed("Python Automation & Data Scraping", "Automate repetitive tasks, parse APIs, clean CSV/JSON feeds, and build scheduled data collectors.", "Vikram Patel", "SkillBridge", "Python Programming", "Beginner", 14, 0.0, 4.65, 9400, "/thumbnails/python.svg", "Hindi", "python,automation,scripting,data collection", "Python")
        );

        List<Course> saved = new ArrayList<>();
        int idx = 1;
        for (CourseSeed d : defs) {
            Course c = new Course();
            c.setTitle(d.title());
            c.setDescription(d.desc());
            c.setInstructor(d.inst());
            c.setPlatform(d.plat());
            c.setCategory(cats.get(d.cat()));
            c.setDifficulty(d.diff());
            c.setDurationHours(d.hrs());
            c.setPrice(BigDecimal.valueOf(d.price()));
            c.setRating(BigDecimal.valueOf(d.rating()));
            c.setEnrollmentCount(d.enroll());
            c.setCourseUrl("#course-" + idx++);
            c.setThumbnailUrl(d.thumb());
            c.setLanguage(d.lang());
            c.setTags(d.tags());
            Set<Skill> skillSet = new HashSet<>();
            for (String sn : d.skillNames()) {
                Skill sk = skills.get(sn);
                if (sk != null) skillSet.add(sk);
            }
            c.setSkills(skillSet);
            saved.add(courseRepository.save(c));
        }
        return saved;
    }

    private void seedUsersAndInteractions(List<Course> courses, Map<String, Skill> skills) {
        if (userRepository.count() > 0) {
            return;
        }
        User admin = createUser("Admin Coordinator", "admin@coursewise.ai", "Admin@123", Role.ADMIN,
                "Master's in CS", "Artificial Intelligence, Cloud Computing", "Platform Administrator",
                "Advanced", "English", true, List.of("Java", "Spring Boot", "PostgreSQL"), skills);

        User student = createUser("Aarav Sharma", "student@coursewise.ai", "Student@123", Role.STUDENT,
                "B.Tech Computer Science", "Data Science, Data Analytics", "Data Analyst",
                "Beginner", "English", true, List.of("Python", "Excel"), skills);

        User peer1 = createUser("Diya Nair", "diya@coursewise.ai", "Student@123", Role.STUDENT,
                "B.Tech IT", "Data Science, Machine Learning", "Data Scientist",
                "Intermediate", "English", true, List.of("Python", "Pandas", "SQL"), skills);

        User peer2 = createUser("Rohan Mehta", "rohan@coursewise.ai", "Student@123", Role.STUDENT,
                "B.E. Software", "Web Development, Java Programming", "Full-Stack Java Developer",
                "Intermediate", "English", true, List.of("Java", "React", "JavaScript"), skills);

        if (courses.size() >= 15) {
            seedActivity(student, courses.get(0), "COMPLETE", 100, 4.9, "Clear fundamentals and great hands-on exercises.");
            seedActivity(student, courses.get(1), "COMPLETE", 100, 4.8, "Loved the Pandas data cleaning modules.");
            seedActivity(student, courses.get(3), "IN_PROGRESS", 65, 4.7, "Window functions section was super practical.");
            seedWishlist(student, courses.get(5));
            seedWishlist(student, courses.get(6));

            seedActivity(peer1, courses.get(1), "COMPLETE", 100, 4.8, "Great Pandas foundation.");
            seedActivity(peer1, courses.get(2), "COMPLETE", 100, 4.7, "Solid statistics walkthrough.");
            seedActivity(peer1, courses.get(6), "COMPLETE", 100, 5.0, "Best scikit-learn course!");
            seedActivity(peer1, courses.get(3), "COMPLETE", 100, 4.6, "Very useful SQL drills.");

            seedActivity(peer2, courses.get(12), "COMPLETE", 100, 4.8, "Great Java OOP refresher.");
            seedActivity(peer2, courses.get(13), "COMPLETE", 100, 5.0, "Spring Security JWT section is top notch.");
            seedActivity(peer2, courses.get(10), "COMPLETE", 100, 4.9, "Modern React + Tailwind workflow.");
        }
        // Keep admin reference used
        admin.getId();
    }

    private User createUser(
            String name, String email, String rawPass, Role role,
            String edu, String domains, String goal, String diff, String lang, boolean onboarded,
            List<String> skillNames, Map<String, Skill> skillsMap) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode(rawPass));
        u.setRole(role);
        u = userRepository.save(u);

        UserProfile p = new UserProfile();
        p.setUser(u);
        p.setEducationLevel(edu);
        p.setInterestedDomains(domains);
        p.setCareerGoal(goal);
        p.setPreferredDifficulty(diff);
        p.setPreferredDuration("Medium (15-30h)");
        p.setPreferredLanguage(lang);
        p.setOnboardingCompleted(onboarded);
        profileRepository.save(p);

        for (String sn : skillNames) {
            Skill sk = skillsMap.get(sn);
            if (sk != null) {
                UserSkill us = new UserSkill();
                us.setUser(u);
                us.setSkill(sk);
                us.setProficiencyLevel("Intermediate");
                userSkillRepository.save(us);
            }
        }
        return u;
    }

    private void seedActivity(User user, Course course, String status, int pct, double score, String comment) {
        LearningProgress lp = new LearningProgress();
        lp.setUser(user);
        lp.setCourse(course);
        lp.setStatus(status);
        lp.setProgressPercent(pct);
        if ("COMPLETE".equals(status) || "COMPLETED".equals(status)) {
            lp.setStatus("COMPLETED");
            lp.setCompletedAt(Instant.now());
        }
        progressRepository.save(lp);

        UserInteraction ui = new UserInteraction();
        ui.setUser(user);
        ui.setCourse(course);
        ui.setInteractionType("COMPLETED".equals(lp.getStatus()) ? "COMPLETE" : "VIEW");
        ui.setInteractionWeight(BigDecimal.valueOf("COMPLETED".equals(lp.getStatus()) ? 3.5 : 1.0));
        interactionRepository.save(ui);

        Rating r = new Rating();
        r.setUser(user);
        r.setCourse(course);
        r.setScore(BigDecimal.valueOf(score));
        ratingRepository.save(r);

        Review rev = new Review();
        rev.setUser(user);
        rev.setCourse(course);
        rev.setRating(BigDecimal.valueOf(score));
        rev.setComment(comment);
        reviewRepository.save(rev);
    }

    private void seedWishlist(User user, Course course) {
        Wishlist w = new Wishlist();
        w.setUser(user);
        w.setCourse(course);
        wishlistRepository.save(w);

        UserInteraction ui = new UserInteraction();
        ui.setUser(user);
        ui.setCourse(course);
        ui.setInteractionType("SAVE");
        ui.setInteractionWeight(BigDecimal.valueOf(2.5));
        interactionRepository.save(ui);
    }
}
