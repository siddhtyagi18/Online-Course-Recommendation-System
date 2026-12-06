import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  BookOpen,
  Compass,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const studentLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/recommendations', label: 'AI Recommendations', icon: Sparkles },
  { to: '/courses', label: 'Explore Courses', icon: Search },
  { to: '/learning-path', label: 'Learning Path', icon: Compass },
  { to: '/wishlist', label: 'Wishlist', icon: Bookmark },
  { to: '/progress', label: 'Learning Progress', icon: TrendingUp },
  { to: '/profile', label: 'My Profile', icon: User },
];

const adminLinks = [
  { to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck },
  { to: '/admin/courses', label: 'Manage Courses', icon: BookOpen },
  { to: '/courses', label: 'Catalog Preview', icon: Search },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { darkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = user?.role === 'ADMIN' ? adminLinks : studentLinks;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navClass = ({ isActive }) =>
    `group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-gradient-to-r from-blue-700 to-indigo-600 text-white shadow-brass'
        : 'text-slate-600 hover:translate-x-0.5 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
    }`;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 dark:bg-slate-950">
      {/* Ambient animated backdrop */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-aurora opacity-70 dark:opacity-40" />
      <div
        aria-hidden
        className="pointer-events-none fixed -left-24 top-24 -z-10 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl animate-float-slow dark:bg-indigo-500/10"
      />
      <div
        aria-hidden
        className="pointer-events-none fixed -right-20 bottom-10 -z-10 h-80 w-80 rounded-full bg-blue-500/15 blur-3xl animate-blob dark:bg-blue-500/10"
      />

      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to={user?.role === 'ADMIN' ? '/admin' : '/dashboard'} className="group flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-indigo-600 text-white shadow-sm transition-transform duration-300 group-hover:scale-105">
                <GraduationCap className="h-5 w-5" />
                <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/25" />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                CourseWise <span className="text-gradient-gold">AI</span>
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:rotate-12 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {user && (
              <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{user.fullName}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{user.role}</p>
                </div>
                <div className="hidden h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-blue-700 text-sm font-bold text-white sm:flex">
                  {(user.fullName || '?').charAt(0).toUpperCase()}
                </div>
                <button type="button" onClick={handleLogout} className="btn-secondary px-3 py-2 text-xs">
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
        <div aria-hidden className="h-px w-full bg-gradient-to-r from-transparent via-brass/50 to-transparent" />
      </header>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6">
        <aside
          className={`${
            mobileOpen ? 'fixed inset-y-16 left-0 z-20 block w-64 bg-white p-4 shadow-xl dark:bg-slate-900' : 'hidden'
          } w-60 shrink-0 lg:block`}
        >
          <nav className="sticky top-24 space-y-1.5">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end={to === '/admin' || to === '/dashboard'} onClick={() => setMobileOpen(false)} className={navClass}>
                <Icon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                {label}
              </NavLink>
            ))}

            {user?.role === 'STUDENT' && (
              <NavLink to="/onboarding" onClick={() => setMobileOpen(false)} className={navClass}>
                <Settings className="h-4 w-4 transition-transform duration-300 group-hover:rotate-90" />
                Preferences Wizard
              </NavLink>
            )}

            <div className="pt-4">
              <div className="rule-gold" />
              <p className="mt-4 px-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                Hybrid ML Engine
              </p>
              <p className="mt-1 px-3.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                TF-IDF content (0.60) blended with collaborative filtering (0.40).
              </p>
            </div>
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="animate-fade-up">{children}</div>
        </main>
      </div>
    </div>
  );
}
