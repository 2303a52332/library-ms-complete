import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lms_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('lms_token');
      localStorage.removeItem('lms_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ── Auth ─────────────────────────────────────────
export const authAPI = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me:       ()     => api.get('/auth/me'),
};

// ── Books ────────────────────────────────────────
export const booksAPI = {
  list:   (params) => api.get('/books', { params }),
  get:    (id)     => api.get(`/books/${id}`),
  create: (data)   => api.post('/books', data),
  update: (id, data) => api.put(`/books/${id}`, data),
  delete: (id)     => api.delete(`/books/${id}`),
};

// ── Members ──────────────────────────────────────
export const membersAPI = {
  list:   (params) => api.get('/members', { params }),
  get:    (id)     => api.get(`/members/${id}`),
  create: (data)   => api.post('/members', data),
  update: (id, data) => api.put(`/members/${id}`, data),
  delete: (id)     => api.delete(`/members/${id}`),
};

// ── Issues ───────────────────────────────────────
export const issuesAPI = {
  list:    (params) => api.get('/issues', { params }),
  overdue: ()       => api.get('/issues/overdue'),
  issue:   (data)   => api.post('/issues', data),
  return:  (id)     => api.put(`/issues/${id}/return`),
  renew:   (id)     => api.put(`/issues/${id}/renew`),
};

// ── Stats ────────────────────────────────────────
export const statsAPI = {
  dashboard: () => api.get('/stats'),
};
