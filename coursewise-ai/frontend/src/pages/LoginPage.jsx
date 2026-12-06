import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, GraduationCap, Lock, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submitCredentials = async (targetEmail, targetPassword) => {
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ email: targetEmail, password: targetPassword });
      if (user.role === 'ADMIN') {
        navigate('/admin');
      } else if (!user.onboardingCompleted) {
        navigate('/onboarding');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitCredentials(email, password);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Decorative classical panel */}
      <aside className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-aurora opacity-70" />
        <div aria-hidden className="pointer-events-none absolute -right-16 top-16 h-72 w-72 rounded-full bg-brass/25 blur-3xl animate-float-slow" />
        <div aria-hidden className="pointer-events-none absolute -left-10 bottom-10 h-64 w-64 rounded-full bg-indigo-400/25 blur-3xl animate-blob" />

        <Link to="/" className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 ring-1 ring-inset ring-white/25 backdrop-blur">
            <GraduationCap className="h-6 w-6" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight">
            CourseWise <span className="text-gradient-gold">AI</span>
          </span>
        </Link>

        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            Explainable Hybrid Recommendations
          </span>
          <h1 className="mt-6 font-display text-4xl font-bold leading-tight xl:text-5xl">
            Welcome back to your personalized learning journey.
          </h1>
          <p className="mt-4 max-w-md text-blue-100">
            Sign in to unlock AI-ranked courses, structured career roadmaps, and progress analytics tuned to your goals.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-blue-50">
            {[
              'TF-IDF content (0.60) + collaborative (0.40) blend',
              'Cold-start aware recommendations from day one',
              'Live evaluation metrics: NDCG@K, MAP@K & more',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-brass-light" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-blue-200">© {new Date().getFullYear()} CourseWise AI · Intelligent Course Recommendation System</p>
      </aside>

      {/* Form panel */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-aurora opacity-60 dark:opacity-40" />
        <div className="card relative w-full max-w-md animate-fade-up p-8">
          <div className="mb-6 flex items-center justify-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-indigo-600 text-white">
              <GraduationCap className="h-6 w-6" />
            </div>
            <span className="text-xl font-extrabold">
              CourseWise <span className="text-gradient-gold">AI</span>
            </span>
          </div>

          <h2 className="text-center text-2xl font-bold">Welcome back</h2>
          <p className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400">
            Sign in to access your personalized recommendations
          </p>

          {error && (
            <div className="mt-4 animate-fade-in rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@coursewise.ai"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
            <p className="mb-2.5 text-center text-xs font-semibold uppercase tracking-wide text-slate-400">
              Quick Demo Accounts
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => submitCredentials('student@coursewise.ai', 'Student@123')}
                className="btn-secondary text-xs"
              >
                Demo Student
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => submitCredentials('admin@coursewise.ai', 'Admin@123')}
                className="btn-secondary text-xs"
              >
                Demo Admin
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            New to CourseWise AI?{' '}
            <Link to="/register" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
