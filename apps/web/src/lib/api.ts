import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { captureError } from '@/lib/sentry';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: attach auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('auth_token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response interceptor: handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response) {
      const { status } = error.response;

      if (status === 401) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth_token');
          window.location.href = '/login';
        }
      }

      if (status === 403) {
        console.error('Access denied');
      }

      if (status >= 500) {
        console.error('Server error:', error.response.data);
        captureError(error, {
          status,
          url: error.config?.url,
          method: error.config?.method,
          responseData: error.response.data as Record<string, unknown>,
        });
      }
    } else if (error.request) {
      console.error('Network error: No response received');
      captureError(error, {
        url: error.config?.url,
        method: error.config?.method,
        message: 'No response received from server',
      });
    }

    return Promise.reject(error);
  }
);

export default api;
