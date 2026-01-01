import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Optionally redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  signup: async (userData: {
    name: string;
    rollNo: string;
    class: string;
    phoneNo?: string;
    email?: string;
    collegeName: string;
    section?: string;
    role?: string;
    password: string;
  }) => {
    const response = await api.post('/auth/signup', userData);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  updatePassword: async (currentPassword: string, newPassword: string) => {
    const response = await api.put('/auth/update-password', {
      currentPassword,
      newPassword
    });
    return response.data;
  },
};

// Code History API
export const codeAPI = {
  getCodeHistory: async () => {
    const response = await api.get('/code');
    return response.data;
  },

  saveCode: async (title: string, language: string, code: string) => {
    const response = await api.post('/code', {
      title,
      language,
      code
    });
    return response.data;
  },

  updateCode: async (id: string, title: string, language: string, code: string) => {
    const response = await api.put(`/code/${id}`, {
      title,
      language,
      code
    });
    return response.data;
  },

  deleteCode: async (id: string) => {
    const response = await api.delete(`/code/${id}`);
    return response.data;
  },

  executeCode: async (code: string, language: string) => {
    const response = await api.post('/code/execute', { code, language });
    return response.data;
  },
};

// Student API
export const studentAPI = {
  getAssessments: async () => {
    const response = await api.get('/student/assessments');
    return response.data;
  },

  getCompletedAssessments: async () => {
    const response = await api.get('/student/assessments/completed');
    return response.data;
  },

  getDashboardStats: async () => {
    const response = await api.get('/student/dashboard/stats');
    return response.data;
  },

  getAssessment: async (id: string) => {
    const response = await api.get(`/student/assessments/${id}`);
    return response.data;
  },

  startExam: async (id: string) => {
    const response = await api.post(`/student/assessments/${id}/start`);
    return response.data;
  },

  submitExam: async (id: string, answers: Array<{ questionId: string; answer: string }>) => {
    const response = await api.post(`/student/assessments/${id}/submit`, { answers });
    return response.data;
  },

  getExamResult: async (id: string) => {
    const response = await api.get(`/student/assessments/${id}/result`);
    return response.data;
  },
};

export default api;

