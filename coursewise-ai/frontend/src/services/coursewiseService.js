import api from './api';

export const authService = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

export const profileService = {
  getProfile: () => api.get('/users/profile').then((r) => r.data),
  updateProfile: (payload) => api.put('/users/profile', payload).then((r) => r.data),
  getStudentDashboard: () => api.get('/dashboard/student').then((r) => r.data),
};

export const courseService = {
  search: (params) => api.get('/courses', { params }).then((r) => r.data),
  getById: (id) => api.get(`/courses/${id}`).then((r) => r.data),
  create: (payload) => api.post('/courses', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/courses/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/courses/${id}`),
  getCategories: () => api.get('/categories').then((r) => r.data),
  createCategory: (payload) => api.post('/categories', payload).then((r) => r.data),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
};

export const recommendationService = {
  getMine: (params) => api.get('/recommendations', { params }).then((r) => r.data),
  refresh: (payload) => api.post('/recommendations/refresh', payload).then((r) => r.data),
  getLearningPath: (careerGoal) =>
    api.get('/learning-path', { params: careerGoal ? { careerGoal } : {} }).then((r) => r.data),
};

export const activityService = {
  getWishlist: () => api.get('/wishlist').then((r) => r.data),
  addWishlist: (courseId) => api.post(`/wishlist/${courseId}`).then((r) => r.data),
  removeWishlist: (courseId) => api.delete(`/wishlist/${courseId}`),
  getReviews: (courseId) => api.get(`/reviews/${courseId}`).then((r) => r.data),
  submitReview: (payload) => api.post('/reviews', payload).then((r) => r.data),
  getProgress: () => api.get('/progress').then((r) => r.data),
  updateProgress: (payload) => api.post('/progress', payload).then((r) => r.data),
};

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  getUsers: () => api.get('/admin/users').then((r) => r.data),
  getStatistics: () => api.get('/admin/statistics').then((r) => r.data),
  getReviews: () => api.get('/admin/reviews').then((r) => r.data),
  deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}`),
};
