import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, Compass } from 'lucide-react';
import Layout from '../components/Layout';
import { useAsyncData } from '../hooks/useAsyncData';
import { recommendationService } from '../services/coursewiseService';
import { CAREER_GOALS } from '../assets/options';

export default function LearningPathPage() {
  const [selectedGoal, setSelectedGoal] = useState('');
  const { data, loading, error } = useAsyncData(
    () => recommendationService.getLearningPath(selectedGoal || undefined),
    [selectedGoal]
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div className="card flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold">
              <Compass className="h-6 w-6 text-indigo-600" />
              AI Learning Path Roadmap
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Goal: <span className="font-bold text-indigo-600">{data?.careerGoal}</span> •{' '}
              {data?.totalSteps || 0} sequential steps • Estimated {data?.estimatedTotalHours || 0} hours
            </p>
          </div>

          <select
            value={selectedGoal}
            onChange={(e) => setSelectedGoal(e.target.value)}
            className="input-field sm:w-64"
          >
            <option value="">Use My Profile Career Goal</option>
            {CAREER_GOALS.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        {loading && <div className="card p-10 text-center text-sm text-slate-500">Generating career roadmap...</div>}
        {error && <div className="card p-8 text-center text-rose-600">{error}</div>}

        {!loading && data && (
          <div className="space-y-4">
            {(data.steps || []).map((step) => (
              <div key={step.step} className="card p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-sm font-extrabold text-white">
                      {step.step}
                    </div>
                    <div>
                      <h2 className="text-lg font-bold">{step.topic}</h2>
                      <p className="text-xs text-slate-500">
                        Target skills: {(step.targetSkills || []).join(', ')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                      <Clock className="h-3.5 w-3.5" /> {step.estimatedHours}h
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold ${
                        step.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : step.status === 'FAST_TRACK'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                      }`}
                    >
                      {step.status === 'COMPLETED' && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {step.status}
                    </span>
                  </div>
                </div>

                {step.courses?.length > 0 && (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {step.courses.map((c) => (
                      <Link
                        key={c.courseId}
                        to={`/courses/${c.courseId}`}
                        className="rounded-xl border border-slate-100 p-3.5 transition hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:hover:bg-slate-800/60"
                      >
                        <p className="text-sm font-bold text-slate-900 dark:text-white">{c.title}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {c.platform} • {c.difficulty} • {c.durationHours}h • ★ {Number(c.rating).toFixed(1)}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
