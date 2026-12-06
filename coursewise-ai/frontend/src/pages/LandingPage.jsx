import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Compass,
  GraduationCap,
  Layers,
  Moon,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import Reveal from '../components/Reveal';

const DOMAIN_MARQUEE = [
  'Data Science', 'Machine Learning', 'Artificial Intelligence', 'Web Development',
  'Java Programming', 'Python Programming', 'Data Analytics', 'Cybersecurity',
  'Cloud Computing', 'Database Management',
];

const FEATURES = [
  {
    icon: Brain,
    title: 'Hybrid ML Recommendations',
    desc: 'Blends TF-IDF cosine similarity (60%) with user-user collaborative filtering (40%) and automatic cold-start fallback.',
  },
  {
    icon: Compass,
    title: 'Goal-Driven Learning Paths',
    desc: 'Generates step-by-step roadmaps for Data Analyst, ML Engineer, Full-Stack Java Developer, and more.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Analytics & Evaluation',
    desc: 'Tracks Precision@K, Recall@K, F1, MAP@K, NDCG@K, RMSE, and MAE across all three recommendation models.',
  },
];

const STATS = [
  { icon: Users, value: '18,000+', label: 'Active learners' },
  { icon: Layers, value: '25+', label: 'Curated courses' },
  { icon: TrendingUp, value: '92%', label: 'Top hybrid match' },
];

export default function LandingPage() {
  const { darkMode, toggleTheme } = useTheme();
  const { user } = useAuth();

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Ambient animated backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-aurora" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/4 -z-10 h-96 w-96 rounded-full bg-indigo-400/25 blur-3xl animate-blob dark:bg-indigo-500/15"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-0 top-40 -z-10 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl animate-float-slow dark:bg-blue-500/10"
      />

      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <div className="group flex items-center gap-2.5">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-indigo-600 text-white shadow-md transition-transform duration-300 group-hover:scale-105">
            <GraduationCap className="h-6 w-6" />
            <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/25" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            CourseWise <span className="text-gradient-gold">AI</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:rotate-12 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link to="/courses" className="btn-secondary hidden sm:inline-flex">
            Explore Catalog
          </Link>
          {user ? (
            <Link to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} className="btn-primary">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary">
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-24 pt-10">
        <div className="mx-auto max-w-3xl text-center">
          <span className="chip animate-fade-down">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-indigo-500" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-600" />
            </span>
            Hybrid TF-IDF + Collaborative Filtering Engine
          </span>

          <h1 className="mt-6 animate-fade-up text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-6xl dark:text-white">
            Discover the Right Courses with{' '}
            <span className="text-gradient-royal">CourseWise AI</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl animate-fade-up text-lg leading-relaxed text-slate-600 [animation-delay:120ms] dark:text-slate-300">
            Stop scrolling through thousands of generic listings. Our hybrid Machine Learning engine analyzes your
            skills, interests, career goal, and peer learning signals to recommend top-fit courses and structured roadmaps.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4 animate-fade-up [animation-delay:220ms]">
            <Link to="/register" className="btn-primary px-6 py-3 text-base">
              Start Personalized Onboarding
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link to="/login" className="btn-secondary px-6 py-3 text-base">
              Try Demo Account
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3 animate-fade-up [animation-delay:320ms]">
            {STATS.map(({ icon: Icon, value, label }) => (
              <div key={label} className="card glass flex items-center gap-3 px-4 py-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="text-left">
                  <p className="text-lg font-extrabold text-slate-900 dark:text-white">{value}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Domain marquee */}
        <div className="relative mt-16 overflow-hidden py-2 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
          <div className="flex w-max animate-marquee gap-3 pause-on-hover">
            {[...DOMAIN_MARQUEE, ...DOMAIN_MARQUEE].map((domain, idx) => (
              <span
                key={`${domain}-${idx}`}
                className="whitespace-nowrap rounded-full border border-slate-200 bg-white/70 px-4 py-2 text-sm font-semibold text-slate-600 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300"
              >
                {domain}
              </span>
            ))}
          </div>
        </div>

        <section className="mt-20 grid gap-6 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc }, idx) => (
            <Reveal key={title} delay={idx * 120}>
              <div className="card group h-full p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-300 hover:shadow-glow dark:hover:border-indigo-800">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 dark:bg-indigo-950 dark:text-indigo-300">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{desc}</p>
              </div>
            </Reveal>
          ))}
        </section>

        <Reveal className="mt-16">
          <section className="card grid gap-8 p-8 md:grid-cols-2 md:items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-indigo-600 dark:text-indigo-400">
                <Layers className="h-4 w-4" />
                10 Core Domains • 25+ Curated Courses
              </div>
              <h2 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
                Built for Students, Guided by Real ML Signals
              </h2>
              <ul className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                {[
                  'Explainable recommendations with match score & reasoning',
                  'Interactive progress tracking, wishlist, and verified peer reviews',
                  'Full-stack React + Spring Boot + FastAPI ML + PostgreSQL architecture',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/courses" className="btn-primary">
                  Browse the Catalog
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/login" className="btn-secondary">
                  Demo as Student
                </Link>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-800 via-blue-700 to-indigo-700 p-6 text-white shadow-brass">
              <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl animate-float" />
              <div className="relative">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-100">
                  <Sparkles className="h-3.5 w-3.5" />
                  Sample AI Explanation
                </p>
                <p className="mt-3 text-lg font-semibold leading-snug">
                  "Recommended because you are interested in Data Science, want to become a Data Analyst, and it covers
                  Python, Pandas, and NumPy."
                </p>

                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between text-xs text-blue-100">
                    <span>Hybrid Score</span>
                    <span className="font-bold text-white">92%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
                    <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-brass-light to-brass animate-sheen bg-[length:200%_100%]" />
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/20 pt-4 text-xs text-blue-100">
                  <span>Content (0.60) + Collab (0.40)</span>
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-brass-light text-brass-light" />
                    4.9 rating
                  </span>
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        <footer className="mt-20">
          <div className="rule-gold" />
          <div className="flex flex-col items-center justify-between gap-3 pt-6 text-sm text-slate-500 sm:flex-row dark:text-slate-400">
            <p>© {new Date().getFullYear()} CourseWise AI — Intelligent Course Recommendation System.</p>
            <p className="font-semibold text-gradient-gold">React · Spring Boot · FastAPI ML · PostgreSQL</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
