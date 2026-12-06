import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bookmark, CheckCircle2, Clock, Globe, Layers, Star, Users } from 'lucide-react';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { activityService, courseService } from '../services/coursewiseService';

export default function CourseDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isSaved, setIsSaved] = useState(false);
  const [progress, setProgress] = useState(null);
  const [pctInput, setPctInput] = useState(25);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cData, revData] = await Promise.all([
        courseService.getById(id),
        activityService.getReviews(id),
      ]);
      setCourse(cData);
      setReviews(revData);

      if (user) {
        const [wish, prog] = await Promise.all([
          activityService.getWishlist(),
          activityService.getProgress(),
        ]);
        setIsSaved(wish.some((w) => w.course.id === Number(id)));
        const existing = prog.find((p) => p.course.id === Number(id));
        setProgress(existing || null);
        if (existing) setPctInput(existing.progressPercent);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user]);

  const toggleWishlist = async () => {
    if (isSaved) {
      await activityService.removeWishlist(id);
      setIsSaved(false);
      setStatusMsg('Removed from wishlist.');
    } else {
      await activityService.addWishlist(id);
      setIsSaved(true);
      setStatusMsg('Saved to your wishlist!');
    }
  };

  const updateProgress = async (status, pct) => {
    const res = await activityService.updateProgress({
      courseId: Number(id),
      status,
      progressPercent: pct,
    });
    setProgress(res);
    setPctInput(res.progressPercent);
    setStatusMsg(status === 'COMPLETED' ? 'Marked as Completed!' : `Progress updated to ${res.progressPercent}%.`);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    await activityService.submitReview({
      courseId: Number(id),
      rating: Number(ratingInput),
      comment: commentInput,
    });
    setCommentInput('');
    setStatusMsg('Review submitted and course rating updated!');
    loadAll();
  };

  const content = loading ? (
    <div className="card p-10 text-center text-sm text-slate-500">Loading course details...</div>
  ) : !course ? (
    <div className="card p-10 text-center text-rose-600">Course not found.</div>
  ) : (
    <div className="space-y-6">
      <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to Courses
      </Link>

      {statusMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
          {statusMsg}
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="grid md:grid-cols-3">
          <div className="bg-slate-100 dark:bg-slate-800">
            <img
              src={course.thumbnailUrl || '/thumbnails/data-science.svg'}
              alt={course.title}
              className="h-full min-h-[220px] w-full object-cover"
            />
          </div>
          <div className="p-6 md:col-span-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-lg bg-indigo-100 px-2.5 py-1 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {course.category}
              </span>
              <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {course.difficulty}
              </span>
              <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                ★ {Number(course.rating).toFixed(2)}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">{course.title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{course.description}</p>

            <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-slate-600 sm:grid-cols-4 dark:text-slate-300">
              <div className="flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-indigo-500" />
                {course.platform}
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-indigo-500" />
                {course.durationHours} hours
              </div>
              <div className="flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-indigo-500" />
                {course.language}
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-indigo-500" />
                {Number(course.enrollmentCount || 0).toLocaleString()} learners
              </div>
            </div>

            <p className="mt-4 text-sm font-medium text-slate-700 dark:text-slate-200">
              Instructor: <span className="font-bold">{course.instructor}</span> • Price:{' '}
              <span className="font-bold text-indigo-600">
                {Number(course.price) === 0 ? 'Free' : `$${Number(course.price).toFixed(2)}`}
              </span>
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {(course.skills || []).map((sk) => (
                <span key={sk} className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  {sk}
                </span>
              ))}
            </div>

            {user ? (
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                <button type="button" onClick={toggleWishlist} className="btn-secondary">
                  <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-indigo-600 text-indigo-600' : ''}`} />
                  {isSaved ? 'Saved in Wishlist' : 'Save to Wishlist'}
                </button>
                <button type="button" onClick={() => updateProgress('IN_PROGRESS', pctInput)} className="btn-secondary">
                  Track Progress ({pctInput}%)
                </button>
                <button type="button" onClick={() => updateProgress('COMPLETED', 100)} className="btn-primary">
                  <CheckCircle2 className="h-4 w-4" />
                  {progress?.status === 'COMPLETED' ? 'Completed' : 'Mark as Completed'}
                </button>
              </div>
            ) : (
              <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
                <Link to="/login" className="btn-primary">Sign in to Save, Track Progress & Review</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {user && (
        <div className="card p-6">
          <h2 className="text-base font-bold">Update Learning Progress</h2>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={pctInput}
              onChange={(e) => setPctInput(Number(e.target.value))}
              className="w-64 accent-indigo-600"
            />
            <span className="text-sm font-bold text-indigo-600">{pctInput}%</span>
            <button
              type="button"
              onClick={() => updateProgress(pctInput === 100 ? 'COMPLETED' : 'IN_PROGRESS', pctInput)}
              className="btn-secondary"
            >
              Save Progress
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {user && (
          <form onSubmit={submitReview} className="card space-y-4 p-6">
            <h2 className="text-lg font-bold">Rate & Review This Course</h2>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Rating</label>
              <select
                value={ratingInput}
                onChange={(e) => setRatingInput(Number(e.target.value))}
                className="input-field w-40"
              >
                {[5, 4.5, 4, 3.5, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>★ {r.toFixed(1)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Review Comment</label>
              <textarea
                required
                rows={3}
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Share what you learned and who should take this course..."
                className="input-field"
              />
            </div>
            <button type="submit" className="btn-primary">Submit Review</button>
          </form>
        )}

        <div className="card p-6">
          <h2 className="text-lg font-bold">Student Reviews ({reviews.length})</h2>
          <div className="mt-4 space-y-3">
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">{rev.userName}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      {Number(rev.rating).toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return user ? <Layout>{content}</Layout> : <div className="mx-auto max-w-6xl px-6 py-10">{content}</div>;
}
