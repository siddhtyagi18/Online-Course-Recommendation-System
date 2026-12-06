import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Filter, Search } from 'lucide-react';
import Layout from '../components/Layout';
import CourseCard from '../components/CourseCard';
import { useAuth } from '../context/AuthContext';
import { activityService, courseService } from '../services/coursewiseService';
import { DOMAINS, LANGUAGES, SKILLS_CATALOG } from '../assets/options';

export default function SearchCoursesPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState({
    q: '',
    category: '',
    skill: '',
    difficulty: '',
    priceType: '',
    maxDuration: '',
    minRating: '',
    platform: '',
    language: '',
    sort: 'most_popular',
  });
  const [courses, setCourses] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);

  const fetchCourses = async (activeFilters) => {
    setLoading(true);
    try {
      const clean = {};
      Object.entries(activeFilters).forEach(([k, v]) => {
        if (v !== '' && v !== null) clean[k] = v;
      });
      const res = await courseService.search(clean);
      setCourses(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses(filters);
    if (user) {
      activityService.getWishlist().then((w) => setSavedIds(new Set(w.map((x) => x.course.id))));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleApply = (e) => {
    e.preventDefault();
    fetchCourses(filters);
  };

  const resetFilters = () => {
    const empty = {
      q: '', category: '', skill: '', difficulty: '', priceType: '',
      maxDuration: '', minRating: '', platform: '', language: '', sort: 'most_popular',
    };
    setFilters(empty);
    fetchCourses(empty);
  };

  const toggleSave = async (courseId) => {
    if (!user) return;
    if (savedIds.has(courseId)) {
      await activityService.removeWishlist(courseId);
      setSavedIds((prev) => {
        const next = new Set(prev);
        next.delete(courseId);
        return next;
      });
    } else {
      await activityService.addWishlist(courseId);
      setSavedIds((prev) => new Set(prev).add(courseId));
    }
  };

  const content = (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Filter className="h-5 w-5 text-indigo-600" />
            Search & Filter Courses
          </h1>
          <span className="text-sm font-semibold text-slate-500">{courses.length} courses found</span>
        </div>

        <form onSubmit={handleApply} className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={filters.q}
                onChange={(e) => setFilters({ ...filters, q: e.target.value })}
                placeholder="Search title, skill, topic, or description..."
                className="input-field pl-10"
              />
            </div>
            <select
              value={filters.sort}
              onChange={(e) => {
                const updated = { ...filters, sort: e.target.value };
                setFilters(updated);
                fetchCourses(updated);
              }}
              className="input-field sm:w-48"
            >
              <option value="most_popular">Most Popular</option>
              <option value="highest_rated">Highest Rated</option>
              <option value="newest">Newest</option>
              <option value="most_relevant">Most Relevant</option>
            </select>
            <button type="submit" className="btn-primary">Apply Filters</button>
            <button type="button" onClick={resetFilters} className="btn-secondary">Reset</button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })} className="input-field">
              <option value="">All Categories</option>
              {DOMAINS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>

            <select value={filters.skill} onChange={(e) => setFilters({ ...filters, skill: e.target.value })} className="input-field">
              <option value="">All Skills</option>
              {SKILLS_CATALOG.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            <select value={filters.difficulty} onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })} className="input-field">
              <option value="">All Difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            <select value={filters.priceType} onChange={(e) => setFilters({ ...filters, priceType: e.target.value })} className="input-field">
              <option value="">Any Price</option>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>

            <select value={filters.maxDuration} onChange={(e) => setFilters({ ...filters, maxDuration: e.target.value })} className="input-field">
              <option value="">Any Duration</option>
              <option value="15">Up to 15 hours</option>
              <option value="25">Up to 25 hours</option>
              <option value="40">Up to 40 hours</option>
            </select>

            <select value={filters.minRating} onChange={(e) => setFilters({ ...filters, minRating: e.target.value })} className="input-field">
              <option value="">Any Rating</option>
              <option value="4.5">4.5★ & above</option>
              <option value="4.8">4.8★ & above</option>
            </select>

            <select value={filters.platform} onChange={(e) => setFilters({ ...filters, platform: e.target.value })} className="input-field">
              <option value="">All Platforms</option>
              {['CourseWise Academy', 'DataCamp Studio', 'Coursera Partner', 'DeepAI Labs', 'FrontendForge', 'JavaCraft', 'CloudNative Academy', 'SecureNet', 'AnalyticsHub', 'SkillBridge', 'DBMasters', 'edX OpenTrack'].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            <select value={filters.language} onChange={(e) => setFilters({ ...filters, language: e.target.value })} className="input-field">
              <option value="">All Languages</option>
              {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </form>
      </div>

      {loading ? (
        <div className="card p-10 text-center text-sm text-slate-500">Searching courses...</div>
      ) : courses.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500">No courses match your filters. Try resetting filters.</div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((c) => (
            <CourseCard
              key={c.id}
              course={c}
              isSaved={savedIds.has(c.id)}
              onToggleSave={user ? toggleSave : null}
            />
          ))}
        </div>
      )}
    </div>
  );

  return user ? (
    <Layout>{content}</Layout>
  ) : (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-6 flex items-center justify-between">
        <Link to="/" className="text-lg font-extrabold text-indigo-600">← CourseWise AI</Link>
        <Link to="/login" className="btn-primary">Sign In</Link>
      </div>
      {content}
    </div>
  );
}
