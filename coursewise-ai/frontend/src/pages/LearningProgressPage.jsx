import { Link } from 'react-router-dom';
import { CheckCircle2, TrendingUp } from 'lucide-react';
import Layout from '../components/Layout';
import { useAsyncData } from '../hooks/useAsyncData';
import { activityService } from '../services/coursewiseService';

export default function LearningProgressPage() {
  const { data, loading, reload } = useAsyncData(() => activityService.getProgress(), []);

  const markCompleted = async (courseId) => {
    await activityService.updateProgress({ courseId, status: 'COMPLETED', progressPercent: 100 });
    reload();
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="card p-6">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <TrendingUp className="h-6 w-6 text-indigo-600" />
            Learning Progress & History
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track enrolled courses, update completion, and strengthen your collaborative recommendations.
          </p>
        </div>

        {loading ? (
          <div className="card p-10 text-center text-sm text-slate-500">Loading learning history...</div>
        ) : !data?.length ? (
          <div className="card p-10 text-center text-sm text-slate-500">
            You haven't started any courses yet. Open a course to start tracking progress.
          </div>
        ) : (
          <div className="space-y-4">
            {data.map((item) => (
              <div key={item.id} className="card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-indigo-600">{item.course.category}</span>
                    <span
                      className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${
                        item.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <Link to={`/courses/${item.course.id}`} className="mt-1 block text-base font-bold hover:text-indigo-600">
                    {item.course.title}
                  </Link>
                  <div className="mt-3 h-2.5 w-full max-w-md overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-800 to-indigo-700 transition-all duration-700"
                      style={{ width: `${item.progressPercent}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{item.progressPercent}% complete</p>
                </div>

                <div className="flex items-center gap-3">
                  {item.status !== 'COMPLETED' && (
                    <button type="button" onClick={() => markCompleted(item.course.id)} className="btn-primary text-xs">
                      <CheckCircle2 className="h-4 w-4" />
                      Mark Completed
                    </button>
                  )}
                  <Link to={`/courses/${item.course.id}`} className="btn-secondary text-xs">
                    Open Course
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
