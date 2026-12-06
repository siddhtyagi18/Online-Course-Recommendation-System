import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Sparkles } from 'lucide-react';
import Layout from '../components/Layout';
import { profileService } from '../services/coursewiseService';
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

export default function OnboardingPage() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    profileService.getProfile().then(setProfile).catch(() => setError('Unable to load profile'));
  }, []);

  if (!profile) {
    return (
      <Layout>
        <div className="card p-8 text-center text-sm text-slate-500">Loading onboarding profile...</div>
      </Layout>
    );
  }

  const toggleItem = (field, val) => {
    setProfile((prev) => {
      const current = prev[field] || [];
      return {
        ...prev,
        [field]: current.includes(val) ? current.filter((x) => x !== val) : [...current, val],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await profileService.updateProfile({
        fullName: profile.fullName,
        educationLevel: profile.educationLevel,
        currentSkills: profile.currentSkills,
        interestedDomains: profile.interestedDomains,
        careerGoal: profile.careerGoal,
        preferredDifficulty: profile.preferredDifficulty,
        preferredDuration: profile.preferredDuration,
        preferredLanguage: profile.preferredLanguage,
        bio: profile.bio,
        onboardingCompleted: true,
      });
      await refreshUser();
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save onboarding preferences');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="card relative overflow-hidden bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-800 p-7 text-white animate-fade-up">
          <div aria-hidden className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-brass/25 blur-3xl animate-float-slow" />
          <div className="relative inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            Personalized Onboarding Dashboard
          </div>
          <h1 className="relative mt-3 text-2xl font-extrabold">Welcome, {profile.fullName}!</h1>
          <p className="relative mt-1 text-sm text-blue-100">
            Confirm or fine-tune your skills, domains, and career goals so our TF-IDF + Collaborative engine builds
            your ideal course feed and roadmap.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
        )}

        <form onSubmit={handleSave} className="card space-y-6 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">Career Goal</label>
              <select
                value={profile.careerGoal || CAREER_GOALS[0]}
                onChange={(e) => setProfile({ ...profile, careerGoal: e.target.value })}
                className="input-field"
              >
                {CAREER_GOALS.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">Education Level</label>
              <select
                value={profile.educationLevel || EDUCATION_LEVELS[1]}
                onChange={(e) => setProfile({ ...profile, educationLevel: e.target.value })}
                className="input-field"
              >
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl}>{lvl}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">Preferred Difficulty</label>
              <select
                value={profile.preferredDifficulty || 'Beginner'}
                onChange={(e) => setProfile({ ...profile, preferredDifficulty: e.target.value })}
                className="input-field"
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">Preferred Duration</label>
              <select
                value={profile.preferredDuration || DURATIONS[1]}
                onChange={(e) => setProfile({ ...profile, preferredDuration: e.target.value })}
                className="input-field"
              >
                {DURATIONS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase text-slate-500">Preferred Language</label>
              <select
                value={profile.preferredLanguage || 'English'}
                onChange={(e) => setProfile({ ...profile, preferredLanguage: e.target.value })}
                className="input-field"
              >
                {LANGUAGES.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase text-slate-500">
              Select Your Interested Domains
            </label>
            <div className="flex flex-wrap gap-2">
              {DOMAINS.map((d) => {
                const active = (profile.interestedDomains || []).includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleItem('interestedDomains', d)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase text-slate-500">
              Select Your Current Skills
            </label>
            <div className="flex flex-wrap gap-2">
              {SKILLS_CATALOG.map((sk) => {
                const active = (profile.currentSkills || []).includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleItem('currentSkills', sk)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {sk}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary px-6 py-3">
              <CheckCircle2 className="h-4 w-4" />
              {saving ? 'Saving Preferences...' : 'Complete Setup & Open Dashboard'}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
