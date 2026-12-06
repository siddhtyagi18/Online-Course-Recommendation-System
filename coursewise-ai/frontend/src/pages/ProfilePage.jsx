import { useEffect, useState } from 'react';
import { Save, User } from 'lucide-react';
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

export default function ProfilePage() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    profileService.getProfile().then(setProfile);
  }, []);

  if (!profile) {
    return (
      <Layout>
        <div className="card p-10 text-center text-sm text-slate-500">Loading profile...</div>
      </Layout>
    );
  }

  const toggleItem = (field, value) => {
    setProfile((prev) => {
      const curr = prev[field] || [];
      return {
        ...prev,
        [field]: curr.includes(value) ? curr.filter((x) => x !== value) : [...curr, value],
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const updated = await profileService.updateProfile({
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
      setProfile(updated);
      await refreshUser();
      setMessage('Profile updated! Your AI recommendations will reflect these changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="card p-6">
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <User className="h-6 w-6 text-indigo-600" />
            Student Profile & Preferences
          </h1>
          <p className="mt-1 text-sm text-slate-500">{profile.email}</p>
        </div>

        {message && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
            {message}
          </div>
        )}

        <form onSubmit={handleSave} className="card space-y-6 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Full Name</label>
              <input
                type="text"
                required
                value={profile.fullName || ''}
                onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Education Level</label>
              <select
                value={profile.educationLevel || EDUCATION_LEVELS[0]}
                onChange={(e) => setProfile({ ...profile, educationLevel: e.target.value })}
                className="input-field"
              >
                {EDUCATION_LEVELS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Career Goal</label>
              <select
                value={profile.careerGoal || CAREER_GOALS[0]}
                onChange={(e) => setProfile({ ...profile, careerGoal: e.target.value })}
                className="input-field"
              >
                {CAREER_GOALS.map((g) => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Preferred Difficulty</label>
              <select
                value={profile.preferredDifficulty || 'Any'}
                onChange={(e) => setProfile({ ...profile, preferredDifficulty: e.target.value })}
                className="input-field"
              >
                {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Preferred Duration</label>
              <select
                value={profile.preferredDuration || DURATIONS[1]}
                onChange={(e) => setProfile({ ...profile, preferredDuration: e.target.value })}
                className="input-field"
              >
                {DURATIONS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Preferred Language</label>
              <select
                value={profile.preferredLanguage || 'English'}
                onChange={(e) => setProfile({ ...profile, preferredLanguage: e.target.value })}
                className="input-field"
              >
                {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">Bio / Learning Notes</label>
            <textarea
              rows={2}
              value={profile.bio || ''}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              placeholder="Tell us about your learning targets..."
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase text-slate-500">Interested Domains</label>
            <div className="flex flex-wrap gap-2">
              {DOMAINS.map((d) => {
                const active = (profile.interestedDomains || []).includes(d);
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleItem('interestedDomains', d)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                      active ? 'bg-indigo-600 text-white' : 'border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {d}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold uppercase text-slate-500">Skills</label>
            <div className="flex flex-wrap gap-2">
              {SKILLS_CATALOG.map((sk) => {
                const active = (profile.currentSkills || []).includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleItem('currentSkills', sk)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                      active ? 'bg-blue-600 text-white' : 'border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {sk}
                  </button>
                );
              })}
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </Layout>
  );
}
