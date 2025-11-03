import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error);
  }
);

export default api;

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  requestOTP: (phone) => api.post('/auth/otp/request', { phone }),
  verifyOTP: (phone, otp) => api.post('/auth/otp/verify', { phone, otp }),
};

// Donation API
export const donationAPI = {
  create: (data) => api.post('/donations', data),
  getAll: (params) => api.get('/donations', { params }),
  getById: (id) => api.get(`/donations/${id}`),
  updateStatus: (id, status, reason) => api.patch(`/donations/${id}/status`, { status, reason }),
  getSuggestions: (id) => api.get(`/donations/${id}/suggestions`),
};

// Claim API
export const claimAPI = {
  create: (donationId, data) => api.post(`/donations/${donationId}/claims`, data),
  getForDonation: (donationId) => api.get(`/donations/${donationId}/claims`),
  update: (id, status, reason) => api.patch(`/claims/${id}`, { status, reason }),
  getMyClaims: () => api.get('/claims/me'),
};

// Delivery API
export const deliveryAPI = {
  create: (data) => api.post('/deliveries', data),
  getById: (id) => api.get(`/deliveries/${id}`),
  updateStatus: (id, status, proofPhotos) => api.patch(`/deliveries/${id}/status`, { status, proofPhotos }),
  updateLocation: (id, lat, lng) => api.patch(`/deliveries/${id}/track`, { lat, lng }),
  getMyDeliveries: (status) => api.get('/deliveries/me', { params: { status } }),
};

// Organization API
export const orgAPI = {
  create: (data) => api.post('/orgs', data),
  getAll: (params) => api.get('/orgs', { params }),
  getById: (id) => api.get(`/orgs/${id}`),
  update: (id, data) => api.patch(`/orgs/${id}`, data),
};

// User API
export const userAPI = {
  updateMe: (data) => api.patch('/users/me', data),
  getById: (id) => api.get(`/users/${id}`),
};

// Metrics API
export const metricsAPI = {
  getSummary: (params) => api.get('/metrics/summary', { params }),
  getHeatmap: (params) => api.get('/metrics/heatmap', { params }),
};
