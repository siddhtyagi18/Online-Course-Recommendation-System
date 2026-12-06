import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  CAREER_GOALS,
  DIFFICULTIES,
  DOMAINS,
  DURATIONS,
  EDUCATION_LEVELS,
  LANGUAGES,
  SKILLS_CATALOG,
} from '../assets/options';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    educationLevel: EDUCATION_LEVELS[1],
    careerGoal: CAREER_GOALS[0],
    preferredDifficulty: 'Beginner',
    preferredDuration: DURATIONS[1],
    preferredLanguage: 'English',
    interestedDomains: ['Data Science', 'Data Analytics'],
    currentSkills: ['Python'],
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toggleMulti = (field, value) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((v) => v !== value) : [...prev[field], value],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/onboarding');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-aurora" />
      <div aria-hidden className="pointer-events-none absolute -top-20 right-1/4 -z-10 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl animate-blob dark:bg-indigo-500/10" />
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-0 -z-10 h-72 w-72 rounded-full bg-blue-500/15 blur-3xl animate-float-slow dark:bg-blue-500/10" />
      <div className="card mx-auto max-w-3xl animate-fade-up p-8">
        <Link to="/" className="mb-4 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
            <GraduationCap className="h-6 w-6" />
          </div>
          <span className="text-xl font-extrabold">
            CourseWise <span className="text-indigo-600 dark:text-indigo-400">AI</span>
          </span>
        </Link>

        <h1 className="text-center text-2xl font-bold">Create Your Student Account</h1>
        <p className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400">
          Tell us about your learning background so our AI can tailor your onboarding dashboard
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Aarav Sharma"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Email Address
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="aarav@example.com"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Password (min 6 chars)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Create a strong password"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Education Level
              </label>
              <select
                value={form.educationLevel}
                onChange={(e) => setForm({ ...form, educationLevel: e.target.value })}
                className="input-field"
              >
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl}>{lvl}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Career Goal
              </label>
              <select
                value={form.careerGoal}
                onChange={(e) => setForm({ ...form, careerGoal: e.target.value })}
                className="input-field"
              >
                {CAREER_GOALS.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Preferred Difficulty
              </label>
              <select
                value={form.preferredDifficulty}
                onChange={(e) => setForm({ ...form, preferredDifficulty: e.target.value })}
                className="input-field"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Preferred Learning Duration
              </label>
              <select
                value={form.preferredDuration}
                onChange={(e) => setForm({ ...form, preferredDuration: e.target.value })}
                className="input-field"
              >
                {DURATIONS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                Preferred Language
              </label>
              <select
                value={form.preferredLanguage}
                onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
                className="input-field"
              >
                {LANGUAGES.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
              Interested Domains ({form.interestedDomains.length} selected)
            </label>
            <div className="flex flex-wrap gap-2">
              {DOMAINS.map((domain) => {
                const active = form.interestedDomains.includes(domain);
                return (
                  <button
                    key={domain}
                    type="button"
                    onClick={() => toggleMulti('interestedDomains', domain)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {domain}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
              Current Skills ({form.currentSkills.length} selected)
            </label>
            <div className="flex flex-wrap gap-2">
              {SKILLS_CATALOG.slice(0, 18).map((skill) => {
                const active = form.currentSkills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleMulti('currentSkills', skill)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            {submitting ? 'Creating Account...' : 'Create Account & Continue to Onboarding'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
