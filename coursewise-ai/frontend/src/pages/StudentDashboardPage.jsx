import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Bookmark, CheckCircle2, Compass, Flame, Sparkles, TrendingUp } from 'lucide-react';
import Layout from '../components/Layout';
import CourseCard from '../components/CourseCard';
import Reveal from '../components/Reveal';
import { useAsyncData } from '../hooks/useAsyncData';
import useCountUp from '../hooks/useCountUp';
import { activityService, profileService } from '../services/coursewiseService';

const CHART_COLORS = ['#24386a', '#96680f', '#c39a44', '#1f8055', '#7a1f2b', '#4f6ba6'];

function StatCard({ label, value, icon: Icon, color }) {
  const { ref, value: animated } = useCountUp(value);
  return (
    <div ref={ref} className="card flex items-center gap-4 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-soft">
      <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${color}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{animated}</p>
      </div>
    </div>
  );
}

export default function StudentDashboardPage() {
  const { data, loading, error, reload } = useAsyncData(() => profileService.getStudentDashboard(), []);

  const savedIds = new Set((data?.savedCourses || []).map((w) => w.course.id));

  const toggleSave = async (courseId) => {
    if (savedIds.has(courseId)) {
      await activityService.removeWishlist(courseId);
    } else {
      await activityService.addWishlist(courseId);
    }
    reload();
  };

  if (loading) {
    return (
      <Layout>
        <div className="card p-12 text-center text-sm text-slate-500">Loading your AI learning dashboard...</div>
      </Layout>
    );
  }

  if (error || !data) {
    return (
      <Layout>
        <div className="card p-8 text-center text-rose-600">{error || 'Unable to load dashboard'}</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        <section className="card relative overflow-hidden bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-800 p-7 text-white">
          <div aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-brass/25 blur-3xl animate-float-slow" />
          <div aria-hidden className="pointer-events-none absolute -left-10 -bottom-20 h-52 w-52 rounded-full bg-indigo-400/25 blur-3xl animate-blob" />
          <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
                Career Goal: {data.profile.careerGoal || 'Explore Tech'} • Mode: {data.algorithmUsed}
              </p>
              <h1 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
                Welcome back, {data.profile.fullName}
              </h1>
              <p className="mt-1 text-sm text-blue-100">
                Your personalized recommendations, skill growth, and learning roadmap are synced live.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/recommendations" className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-50">
                View Top 10 AI Picks
              </Link>
              <Link to="/learning-path" className="rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/20">
                Open Learning Path
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Courses Completed', value: data.completedCount, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950' },
            { label: 'In Progress', value: data.inProgressCount, icon: TrendingUp, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950' },
            { label: 'Saved Wishlist', value: data.savedCount, icon: Bookmark, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950' },
            { label: 'Current Skills', value: (data.profile.currentSkills || []).length, icon: Sparkles, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950' },
          ].map((stat, idx) => (
            <Reveal key={stat.label} delay={idx * 90}>
              <StatCard {...stat} />
            </Reveal>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="card p-5">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Learning Activity Overview</h2>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.activityTimeline}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="stage" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#96680f" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Skill Development Overview</h2>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.skillDistribution} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="skill" width={95} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="level" fill="#24386a" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Course Category Distribution</h2>
            <div className="mt-4 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data.categoryDistribution} dataKey="value" nameKey="name" innerRadius={42} outerRadius={75} paddingAngle={3}>
                    {(data.categoryDistribution || []).map((entry, idx) => (
                      <Cell key={entry.name} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              Personalized Recommendations
            </h2>
            <Link to="/recommendations" className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:underline">
              See all 10 <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {(data.recommendations || []).map((rec) => (
              <CourseCard
                key={rec.courseId}
                course={rec}
                score={rec.recommendationScore}
                reason={rec.reason}
                isSaved={savedIds.has(rec.courseId)}
                onToggleSave={toggleSave}
              />
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Compass className="h-5 w-5 text-indigo-600" />
                Recommended Learning Path ({data.learningPath?.careerGoal})
              </h2>
              <Link to="/learning-path" className="text-xs font-semibold text-indigo-600 hover:underline">
                Full Roadmap →
              </Link>
            </div>
            <div className="space-y-3">
              {(data.learningPath?.steps || []).slice(0, 5).map((step) => (
                <div key={step.step} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 dark:border-slate-800">
                  <div>
                    <p className="text-sm font-semibold">
                      {step.step}. {step.topic}
                    </p>
                    <p className="text-xs text-slate-500">
                      {(step.targetSkills || []).join(', ')} • {step.estimatedHours}h
                    </p>
                  </div>
                  <span
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold ${
                      step.status === 'COMPLETED'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    }`}
                  >
                    {step.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Flame className="h-5 w-5 text-amber-500" />
                Trending & Recently Viewed
              </h2>
              <Link to="/courses" className="text-xs font-semibold text-indigo-600 hover:underline">
                Browse Catalog →
              </Link>
            </div>
            <div className="space-y-3">
              {(data.recentlyViewed?.length ? data.recentlyViewed : data.trendingCourses || []).slice(0, 5).map((c) => (
                <Link
                  key={c.id}
                  to={`/courses/${c.id}`}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-3 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{c.title}</p>
                    <p className="text-xs text-slate-500">
                      {c.category} • {c.difficulty} • {c.durationHours}h
                    </p>
                  </div>
                  <span className="text-xs font-bold text-indigo-600">★ {Number(c.rating).toFixed(1)}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
