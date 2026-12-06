import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BookOpen, Brain, MessageSquare, ShieldCheck, Sparkles, Trash2, Users } from 'lucide-react';
import Layout from '../components/Layout';
import Reveal from '../components/Reveal';
import { useAsyncData } from '../hooks/useAsyncData';
import useCountUp from '../hooks/useCountUp';
import { adminService } from '../services/coursewiseService';

function AdminStatCard({ label, value, icon: Icon, delay = 0 }) {
  const { ref, value: animated } = useCountUp(value);
  return (
    <Reveal delay={delay}>
      <div ref={ref} className="card flex items-center gap-4 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-soft">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
          <Icon className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
          <p className="text-2xl font-extrabold">{animated}</p>
        </div>
      </div>
    </Reveal>
  );
}

export default function AdminDashboardPage() {
  const { data: dash, loading: l1 } = useAsyncData(() => adminService.getDashboard(), []);
  const { data: stats, loading: l2 } = useAsyncData(() => adminService.getStatistics(), []);
  const { data: users } = useAsyncData(() => adminService.getUsers(), []);
  const { data: reviews, reload: reloadReviews } = useAsyncData(() => adminService.getReviews(), []);

  const handleDeleteReview = async (id) => {
    await adminService.deleteReview(id);
    reloadReviews();
  };

  if (l1 || l2) {
    return (
      <Layout>
        <div className="card p-10 text-center text-sm text-slate-500">Loading admin analytics & ML evaluation...</div>
      </Layout>
    );
  }

  const mlModels = stats?.mlEvaluation?.models || [];

  return (
    <Layout>
      <div className="space-y-8">
        <div className="card relative flex flex-col justify-between gap-4 overflow-hidden bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-800 p-7 text-white sm:flex-row sm:items-center">
          <div aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-brass/25 blur-3xl animate-float-slow" />
          <div className="relative">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-100">
              <ShieldCheck className="h-4 w-4" /> Administrator Control Center
            </span>
            <h1 className="mt-1 text-2xl font-extrabold">Platform & ML Evaluation Analytics</h1>
          </div>
          <Link to="/admin/courses" className="relative rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-50">
            Manage Courses & Categories
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Registered Students', value: dash?.totalStudents || 0, icon: Users },
            { label: 'Total Courses', value: dash?.totalCourses || 0, icon: BookOpen },
            { label: 'Student Reviews', value: dash?.totalReviews || 0, icon: MessageSquare },
            { label: 'AI Recommendations Logged', value: dash?.totalRecommendations || 0, icon: Sparkles },
          ].map(({ label, value, icon: Icon }, idx) => (
            <AdminStatCard key={label} label={label} value={value} icon={Icon} delay={idx * 90} />
          ))}
        </div>

        <section className="card p-6">
          <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Brain className="h-5 w-5 text-indigo-600" />
              ML Recommendation Model Evaluation (K={stats?.mlEvaluation?.k || 5})
            </h2>
            <span className="text-xs text-slate-500">
              Evaluated on {stats?.mlEvaluation?.evaluated_users || 0} held-out users ({stats?.mlEvaluation?.test_interactions || 0} test interactions)
            </span>
          </div>

          {mlModels.length === 0 ? (
            <p className="text-sm text-amber-600">ML evaluation service is currently offline.</p>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2.5 pr-3">Model</th>
                      <th className="py-2.5 px-2">P@5</th>
                      <th className="py-2.5 px-2">R@5</th>
                      <th className="py-2.5 px-2">F1</th>
                      <th className="py-2.5 px-2">MAP@5</th>
                      <th className="py-2.5 px-2">NDCG@5</th>
                      <th className="py-2.5 px-2">RMSE</th>
                      <th className="py-2.5 pl-2">MAE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mlModels.map((m) => (
                      <tr key={m.mode} className="border-b border-slate-100 dark:border-slate-800/70">
                        <td className="py-3 pr-3 font-bold">{m.model}</td>
                        <td className="py-3 px-2">{m.precision_at_k}</td>
                        <td className="py-3 px-2">{m.recall_at_k}</td>
                        <td className="py-3 px-2">{m.f1_score}</td>
                        <td className="py-3 px-2">{m.map_at_k}</td>
                        <td className="py-3 px-2 font-semibold text-indigo-600">{m.ndcg_at_k}</td>
                        <td className="py-3 px-2">{m.rmse}</td>
                        <td className="py-3 pl-2">{m.mae}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mlModels}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                    <XAxis dataKey="mode" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 1]} tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="precision_at_k" name="Precision@5" fill="#24386a" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="recall_at_k" name="Recall@5" fill="#1f8055" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="ndcg_at_k" name="NDCG@5" fill="#96680f" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="card p-6">
            <h2 className="mb-4 text-base font-bold">Courses by Category</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.categoryDistribution || []}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={60} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="courses" fill="#96680f" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="mb-4 text-base font-bold">Registered Students ({users?.length || 0})</h2>
            <div className="max-h-64 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                    <th className="py-2">Student</th>
                    <th className="py-2">Goal</th>
                    <th className="py-2">Completed</th>
                    <th className="py-2">Saved</th>
                  </tr>
                </thead>
                <tbody>
                  {(users || []).map((u) => (
                    <tr key={u.id} className="border-b border-slate-100 dark:border-slate-800/70">
                      <td className="py-2.5">
                        <p className="font-bold">{u.fullName}</p>
                        <p className="text-slate-500">{u.email}</p>
                      </td>
                      <td className="py-2.5">{u.careerGoal || '-'}</td>
                      <td className="py-2.5 font-semibold text-emerald-600">{u.completedCourses}</td>
                      <td className="py-2.5 font-semibold text-indigo-600">{u.savedCourses}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="mb-4 text-base font-bold">User Review Moderation</h2>
          <div className="space-y-3">
            {(reviews || []).map((rev) => (
              <div key={rev.id} className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                <div>
                  <p className="text-sm font-bold">
                    {rev.courseTitle} <span className="text-amber-500">★ {Number(rev.rating).toFixed(1)}</span>
                  </p>
                  <p className="text-xs text-slate-500">By {rev.userName}</p>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{rev.comment}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteReview(rev.id)}
                  className="rounded-xl p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60"
                  title="Delete review"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
}
