import { Bookmark, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useAsyncData } from '../hooks/useAsyncData';
import { activityService } from '../services/coursewiseService';

export default function WishlistPage() {
  const { data, loading, reload } = useAsyncData(() => activityService.getWishlist(), []);

  const handleRemove = async (courseId) => {
    await activityService.removeWishlist(courseId);
    reload();
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="card flex items-center justify-between p-6">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold">
              <Bookmark className="h-6 w-6 text-indigo-600" />
              Saved Wishlist
            </h1>
            <p className="mt-1 text-sm text-slate-500">Courses you bookmarked for future study.</p>
          </div>
          <Link to="/courses" className="btn-secondary">Browse More</Link>
        </div>

        {loading ? (
          <div className="card p-10 text-center text-sm text-slate-500">Loading wishlist...</div>
        ) : !data?.length ? (
          <div className="card p-10 text-center text-sm text-slate-500">
            Your wishlist is empty. Explore courses to save your favorites.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {data.map((item) => (
              <div key={item.id} className="card flex items-center justify-between gap-4 p-5">
                <div>
                  <span className="text-xs font-semibold text-indigo-600">
                    {item.course.category} • {item.course.difficulty}
                  </span>
                  <Link to={`/courses/${item.course.id}`} className="mt-1 block text-base font-bold hover:text-indigo-600">
                    {item.course.title}
                  </Link>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.course.platform} • {item.course.durationHours}h • ★ {Number(item.course.rating).toFixed(1)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(item.course.id)}
                  className="rounded-xl p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/60"
                  title="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
