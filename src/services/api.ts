import axios from 'axios';

// Create of Axios instance
const api = axios.create({
  baseURL: '/api'
});

// Request Interceptor to add Authorization header dynamically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('teens_church_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
