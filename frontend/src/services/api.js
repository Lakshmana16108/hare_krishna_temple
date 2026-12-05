import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractErrorMessage(err, fallback = 'An error occurred.') {
  return err?.response?.data?.error || err?.message || fallback;
}

export const publicApi = {
  getHome: () => api.get('/public/home').then((r) => r.data),
  getDarshan: () => api.get('/public/darshan').then((r) => r.data),
  getSundayProgram: () => api.get('/public/sunday-program').then((r) => r.data),
  getFestivals: () => api.get('/public/festivals').then((r) => r.data),
  getFestivalBySlug: (slug) => api.get(`/public/festivals/${slug}`).then((r) => r.data),
  getClasses: () => api.get('/public/classes').then((r) => r.data),
  getAnnouncements: () => api.get('/public/announcements').then((r) => r.data),
  getPrabhupada: () => api.get('/public/prabhupada').then((r) => r.data),
  getContact: () => api.get('/public/contact').then((r) => r.data),
  getTranslations: () => api.get('/public/translations').then((r) => r.data),
};

export const authApi = {
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (payload) => api.put('/auth/profile', payload).then((r) => r.data),
  changePassword: (payload) => api.put('/auth/password', payload).then((r) => r.data),
};

export const adminApi = {
  getOverview: () => api.get('/admin/overview').then((r) => r.data),

  // Darshan
  getDarshan: () => api.get('/admin/darshan').then((r) => r.data),
  updateDarshan: (sessionKey, payload) =>
    api.put(`/admin/darshan/${sessionKey}`, payload).then((r) => r.data),

  // Sunday Love Feast
  getSundayPrograms: () => api.get('/admin/sunday-programs').then((r) => r.data),
  createSundayProgram: (payload) =>
    api.post('/admin/sunday-programs', payload).then((r) => r.data),
  updateSundayProgram: (id, payload) =>
    api.put(`/admin/sunday-programs/${id}`, payload).then((r) => r.data),
  deleteSundayProgram: (id) =>
    api.delete(`/admin/sunday-programs/${id}`).then((r) => r.data),
  reorderSundayPrograms: (items) =>
    api.put('/admin/sunday-programs/reorder', { items }).then((r) => r.data),

  // Festivals
  getFestivals: () => api.get('/admin/festivals').then((r) => r.data),
  createFestival: (payload) => api.post('/admin/festivals', payload).then((r) => r.data),
  updateFestival: (id, payload) =>
    api.put(`/admin/festivals/${id}`, payload).then((r) => r.data),
  toggleFestivalPublish: (id, is_published) =>
    api.patch(`/admin/festivals/${id}/publish`, { is_published }).then((r) => r.data),
  deleteFestival: (id) => api.delete(`/admin/festivals/${id}`).then((r) => r.data),

  // Classes
  getClasses: () => api.get('/admin/classes').then((r) => r.data),
  createClass: (payload) => api.post('/admin/classes', payload).then((r) => r.data),
  updateClass: (id, payload) => api.put(`/admin/classes/${id}`, payload).then((r) => r.data),
  deleteClass: (id) => api.delete(`/admin/classes/${id}`).then((r) => r.data),

  // Announcements
  getAnnouncements: () => api.get('/admin/announcements').then((r) => r.data),
  createAnnouncement: (payload) =>
    api.post('/admin/announcements', payload).then((r) => r.data),
  updateAnnouncement: (id, payload) =>
    api.put(`/admin/announcements/${id}`, payload).then((r) => r.data),
  deleteAnnouncement: (id) => api.delete(`/admin/announcements/${id}`).then((r) => r.data),

  // Prabhupada
  getPrabhupada: () => api.get('/admin/prabhupada').then((r) => r.data),
  updatePrabhupada: (payload) => api.put('/admin/prabhupada', payload).then((r) => r.data),

  // Contact
  getContact: () => api.get('/admin/contact').then((r) => r.data),
  updateContact: (payload) => api.put('/admin/contact', payload).then((r) => r.data),

  // Language content
  getTranslations: () => api.get('/admin/translations').then((r) => r.data),
  updateTranslations: (items) =>
    api.put('/admin/translations', { items }).then((r) => r.data),

  // Media
  getMedia: () => api.get('/admin/media').then((r) => r.data),
  uploadMedia: (formData) =>
    api
      .post('/admin/media/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  deleteMedia: (id) => api.delete(`/admin/media/${id}`).then((r) => r.data),

  // Backup & Admin Accounts
  downloadBackup: () =>
    api.get('/admin/backup', { responseType: 'blob' }).then((r) => r.data),
  getUsers: () => api.get('/admin/users').then((r) => r.data),
  createUser: (payload) => api.post('/admin/users', payload).then((r) => r.data),
};

export default api;
