import api from './api';

export const authService = {
  register: (payload) => api.post('/auth/register', payload).then((res) => res.data),
  login: (payload) => api.post('/auth/login', payload).then((res) => res.data),
  getMe: () => api.get('/auth/me').then((res) => res.data),
  updateMe: (payload) => api.put('/auth/me', payload).then((res) => res.data),
};

export const movieService = {
  getAll: (params = {}) => api.get('/movies', { params }).then((res) => res.data),
  getById: (id) => api.get(`/movies/${id}`).then((res) => res.data),
  create: (payload) => api.post('/movies', payload).then((res) => res.data),
  update: (id, payload) => api.put(`/movies/${id}`, payload).then((res) => res.data),
  remove: (id) => api.delete(`/movies/${id}`).then((res) => res.data),
};

export const seriesService = {
  getAll: (params = {}) => api.get('/series', { params }).then((res) => res.data),
  getById: (id) => api.get(`/series/${id}`).then((res) => res.data),
  create: (payload) => api.post('/series', payload).then((res) => res.data),
  update: (id, payload) => api.put(`/series/${id}`, payload).then((res) => res.data),
  remove: (id) => api.delete(`/series/${id}`).then((res) => res.data),
};

export const watchlistService = {
  getAll: () => api.get('/watchlist').then((res) => res.data),
  add: (payload) => api.post('/watchlist', payload).then((res) => res.data),
  remove: (id) => api.delete(`/watchlist/${id}`).then((res) => res.data),
};

export const profileService = {
  getAll: () => api.get('/profiles').then((res) => res.data),
  create: (payload) => api.post('/profiles', payload).then((res) => res.data),
  update: (id, payload) => api.put(`/profiles/${id}`, payload).then((res) => res.data),
  remove: (id) => api.delete(`/profiles/${id}`).then((res) => res.data),
};

export const historyService = {
  getAll: (params = {}) => api.get('/history', { params }).then((res) => res.data),
  getItem: (mediaType, mediaId) =>
    api.get(`/history/item/${mediaType}/${mediaId}`).then((res) => res.data),
  record: (payload) => api.post('/history', payload).then((res) => res.data),
  removeItem: (id) => api.delete(`/history/${id}`).then((res) => res.data),
  clearAll: () => api.delete('/history').then((res) => res.data),
};

export const reviewService = {
  getByMedia: (mediaId, mediaType) =>
    api.get(`/reviews/${mediaId}`, { params: { mediaType } }).then((res) => res.data),
  create: (payload) => api.post('/reviews', payload).then((res) => res.data),
  remove: (id) => api.delete(`/reviews/${id}`).then((res) => res.data),
};

export const subscriptionService = {
  getPlans: () => api.get('/subscriptions/plans').then((res) => res.data),
  getMySubscription: () => api.get('/subscriptions/my').then((res) => res.data),
  validateCoupon: (payload) => api.post('/subscriptions/validate-coupon', payload).then((res) => res.data),
  create: (payload) => api.post('/subscriptions', payload).then((res) => res.data),
  verifyDemo: (payload) => api.post('/subscriptions/verify-demo', payload).then((res) => res.data),
};

export const notificationService = {
  getAll: () => api.get('/notifications').then((res) => res.data),
  markRead: (id) => api.put(`/notifications/${id}/read`).then((res) => res.data),
};

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard').then((res) => res.data),
  getUsers: () => api.get('/admin/users').then((res) => res.data),
  updateUser: (id, payload) => api.put(`/admin/users/${id}`, payload).then((res) => res.data),
  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((res) => res.data),
  getMedia: () => api.get('/admin/movies').then((res) => res.data),
  getSubscriptions: () => api.get('/admin/subscriptions').then((res) => res.data),
  getCoupons: () => api.get('/admin/coupons').then((res) => res.data),
  createCoupon: (payload) => api.post('/admin/coupons', payload).then((res) => res.data),
  toggleCoupon: (id) => api.put(`/admin/coupons/${id}`).then((res) => res.data),
  deleteCoupon: (id) => api.delete(`/admin/coupons/${id}`).then((res) => res.data),
  getReviews: () => api.get('/admin/reviews').then((res) => res.data),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`).then((res) => res.data),
};
