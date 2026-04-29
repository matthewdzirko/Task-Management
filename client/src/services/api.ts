import axios, { AxiosResponse } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

//Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});


interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    token: string;
  };
}

//Request interceptor to add auth token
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

//Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      //Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

//Types
export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  created_at: string;
}

export interface Task {
  id: number;
  user_id: number;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: string;
  estimated_hours?: number;
  actual_hours?: number;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface TaskAnalytics {
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  in_progress_tasks: number;
  overdue_tasks: number;
  completion_rate: number;
  average_completion_time: number;
  total_hours_estimated: number;
  total_hours_actual: number;
  productivity_score: number;
}

export interface CreateTaskData {
  title: string;
  description?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  due_date?: string;
  estimated_hours?: number;
  actual_hours?: number;
  tags?: string[];
}

export interface TaskFilters {
  status?: string;
  priority?: string;
  tags?: string[];
  due_date_from?: string;
  due_date_to?: string;
  search?: string;
}

//API functions
export const authAPI = {
  login: (email: string, password: string): Promise<AxiosResponse<AuthResponse>> =>
    api.post<AuthResponse>('/auth/login', { email, password }),

  register: (userData: { email: string; password: string; first_name: string; last_name: string }): Promise<AxiosResponse<AuthResponse>> =>
    api.post<AuthResponse>('/auth/register', userData),
};

export const taskAPI = {
  getTasks: (filters?: TaskFilters): Promise<AxiosResponse<{ success: boolean; data: Task[]; count: number }>> =>
    api.get('/tasks', { params: filters }),
  
  getTask: (id: number): Promise<AxiosResponse<{ success: boolean; data: Task }>> =>
    api.get(`/tasks/${id}`),
  
  createTask: (taskData: CreateTaskData): Promise<AxiosResponse<{ success: boolean; data: Task }>> =>
    api.post('/tasks', taskData),
  
  updateTask: (id: number, taskData: Partial<CreateTaskData>): Promise<AxiosResponse<{ success: boolean; data: Task }>> =>
    api.put(`/tasks/${id}`, taskData),
  
  deleteTask: (id: number): Promise<AxiosResponse<{ success: boolean }>> =>
    api.delete(`/tasks/${id}`),
};

export const analyticsAPI = {
  getTaskAnalytics: (dateFrom?: string, dateTo?: string): Promise<AxiosResponse<{ success: boolean; data: TaskAnalytics }>> =>
    api.get('/analytics/tasks', { params: { date_from: dateFrom, date_to: dateTo } }),
  
  getProductivityTrends: (days?: number): Promise<AxiosResponse<{ success: boolean; data: any }>> =>
    api.get('/analytics/productivity', { params: { days } }),
  
  getCompletionTrends: (weeks?: number): Promise<AxiosResponse<{ success: boolean; data: any }>> =>
    api.get('/analytics/completion-trends', { params: { weeks } }),
  
  getPriorityDistribution: (): Promise<AxiosResponse<{ success: boolean; data: any }>> =>
    api.get('/analytics/priority-distribution'),
};

export default api;





