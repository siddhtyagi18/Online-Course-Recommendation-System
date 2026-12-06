import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import StudentDashboardPage from './pages/StudentDashboardPage';
import RecommendationsPage from './pages/RecommendationsPage';
import CourseDetailsPage from './pages/CourseDetailsPage';
import SearchCoursesPage from './pages/SearchCoursesPage';
import WishlistPage from './pages/WishlistPage';
import LearningProgressPage from './pages/LearningProgressPage';
import LearningPathPage from './pages/LearningPathPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import CourseManagementPage from './pages/CourseManagementPage';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/courses" element={<SearchCoursesPage />} />
            <Route path="/courses/:id" element={<CourseDetailsPage />} />

            <Route path="/onboarding" element={<ProtectedRoute role="STUDENT"><OnboardingPage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute role="STUDENT"><StudentDashboardPage /></ProtectedRoute>} />
            <Route path="/recommendations" element={<ProtectedRoute role="STUDENT"><RecommendationsPage /></ProtectedRoute>} />
            <Route path="/wishlist" element={<ProtectedRoute role="STUDENT"><WishlistPage /></ProtectedRoute>} />
            <Route path="/progress" element={<ProtectedRoute role="STUDENT"><LearningProgressPage /></ProtectedRoute>} />
            <Route path="/learning-path" element={<ProtectedRoute role="STUDENT"><LearningPathPage /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

            <Route path="/admin" element={<ProtectedRoute role="ADMIN"><AdminDashboardPage /></ProtectedRoute>} />
            <Route path="/admin/courses" element={<ProtectedRoute role="ADMIN"><CourseManagementPage /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
