import { useState } from 'react';
import { RefreshCw, Sliders, Sparkles } from 'lucide-react';
import Layout from '../components/Layout';
import CourseCard from '../components/CourseCard';
import { useAsyncData } from '../hooks/useAsyncData';
import { activityService, recommendationService } from '../services/coursewiseService';

export default function RecommendationsPage() {
  const [contentWeight, setContentWeight] = useState(0.6);
  const [mode, setMode] = useState('hybrid');
  const [refreshing, setRefreshing] = useState(false);

  const { data, setData, loading, error } = useAsyncData(() => recommendationService.getMine({ topK: 10 }), []);
  const { data: wishlist, reload: reloadWishlist } = useAsyncData(() => activityService.getWishlist(), []);

  const savedIds = new Set((wishlist || []).map((w) => w.course.id));

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const collabWeight = Number((1 - contentWeight).toFixed(2));
      const updated = await recommendationService.refresh({
        contentWeight,
        collaborativeWeight: collabWeight,
        topK: 10,
        mode,
      });
      setData(updated);
    } finally {
      setRefreshing(false);
    }
  };

  const toggleSave = async (courseId) => {
    if (savedIds.has(courseId)) {
      await activityService.removeWishlist(courseId);
    } else {
      await activityService.addWishlist(courseId);
    }
    reloadWishlist();
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="card flex flex-col justify-between gap-4 p-6 lg:flex-row lg:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold">
              <Sparkles className="h-6 w-6 text-indigo-600" />
              Top 10 Personalized AI Recommendations
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Algorithm: <span className="font-semibold text-indigo-600">{data?.algorithmUsed || 'HYBRID'}</span>
              {data?.coldStart ? ' (Automatic Content-Based Cold-Start Fallback)' : ' (TF-IDF Content + User-Item Collaborative)'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700">
              <Sliders className="h-4 w-4 text-indigo-600" />
              <span>Content {Math.round(contentWeight * 100)}% / Collab {Math.round((1 - contentWeight) * 100)}%</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={contentWeight}
                onChange={(e) => setContentWeight(Number(e.target.value))}
                className="w-24 accent-indigo-600"
              />
            </div>

            <select value={mode} onChange={(e) => setMode(e.target.value)} className="input-field w-40">
              <option value="hybrid">Hybrid</option>
              <option value="content">Content-Based</option>
              <option value="collaborative">Collaborative</option>
            </select>

            <button type="button" onClick={handleRefresh} disabled={refreshing} className="btn-primary">
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              Recalculate
            </button>
          </div>
        </div>

        {loading && <div className="card p-10 text-center text-sm text-slate-500">Computing ML similarity vectors...</div>}
        {error && <div className="card p-8 text-center text-rose-600">{error}</div>}

        {!loading && data && (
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
        )}
      </div>
    </Layout>
  );
}
