import { Link } from 'react-router-dom';
import { Bookmark, Clock, Sparkles, Star } from 'lucide-react';

export default function CourseCard({
  course,
  reason,
  score,
  isSaved,
  onToggleSave,
}) {
  const id = course.courseId || course.id;
  const thumb = course.thumbnailUrl || '/thumbnails/data-science.svg';
  const priceLabel = Number(course.price || 0) === 0 ? 'Free' : `$${Number(course.price).toFixed(2)}`;
  const pct = score !== undefined && score !== null ? Math.round(score * 100) : null;

  return (
    <div className="card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-300 hover:shadow-glow dark:hover:border-indigo-800">
      <div className="relative h-40 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={thumb}
          alt={course.title}
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-lg bg-slate-900/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
            {course.category}
          </span>
          <span className="rounded-lg bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-800">
            {course.difficulty}
          </span>
        </div>
        {pct !== null && (
          <div className="badge-gold shimmer absolute right-3 top-3 overflow-hidden">
            <Sparkles className="h-3.5 w-3.5" />
            {pct}% Match
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-indigo-600 dark:text-indigo-400">{course.platform}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {Number(course.rating || 0).toFixed(1)}
          </span>
        </div>

        <Link
          to={`/courses/${id}`}
          className="line-clamp-2 text-base font-bold text-slate-900 transition-colors hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400"
        >
          {course.title}
        </Link>

        {reason && (
          <p className="mt-2 rounded-xl border border-indigo-100 bg-indigo-50/80 p-2.5 text-xs leading-relaxed text-indigo-800 dark:border-indigo-900/60 dark:bg-indigo-950/60 dark:text-indigo-200">
            {reason}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(course.skills || []).slice(0, 3).map((sk) => (
            <span
              key={sk}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 transition-colors group-hover:bg-indigo-50 group-hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-300 dark:group-hover:bg-indigo-950 dark:group-hover:text-indigo-300"
            >
              {sk}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {course.durationHours}h
          </span>
          <span className="font-bold text-slate-900 dark:text-white">{priceLabel}</span>
          <div className="flex items-center gap-2">
            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(id)}
                title={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`rounded-lg p-1.5 transition-all duration-200 active:scale-90 ${
                  isSaved
                    ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark className={`h-4 w-4 transition-transform ${isSaved ? 'scale-110 fill-current' : ''}`} />
              </button>
            )}
            <Link to={`/courses/${id}`} className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Details →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
