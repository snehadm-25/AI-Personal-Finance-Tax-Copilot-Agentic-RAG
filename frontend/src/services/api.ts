import axios from 'axios';
import {
  User,
  DashboardSummary,
  Income,
  Expense,
  Budget,
  DocumentItem,
  ChatMessage,
  Conversation,
  TaxEstimate
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth Services
export const authService = {
  login: async (email: string, password: string) => {
    const res = await api.post<{ access_token: string; user: User }>('/auth/login', { email, password });
    localStorage.setItem('token', res.data.access_token);
    return res.data;
  },
  register: async (email: string, password: string, full_name: string) => {
    const res = await api.post<{ access_token: string; user: User }>('/auth/register', { email, password, full_name });
    localStorage.setItem('token', res.data.access_token);
    return res.data;
  },
  getMe: async () => {
    const res = await api.get<User>('/auth/me');
    return res.data;
  },
  logout: () => {
    localStorage.removeItem('token');
  }
};

// Dashboard Services
export const dashboardService = {
  getSummary: async (tax_year: string = '2026') => {
    const res = await api.get<DashboardSummary>('/dashboard', { params: { tax_year } });
    return res.data;
  }
};

// Income Services
export const incomeService = {
  getAll: async () => {
    const res = await api.get<Income[]>('/income');
    return res.data;
  },
  create: async (data: { amount: number; category: string; date: string; description?: string }) => {
    const res = await api.post<Income>('/income', data);
    return res.data;
  },
  delete: async (id: string) => {
    await api.delete(`/income/${id}`);
  }
};

// Expense Services
export const expenseService = {
  getAll: async () => {
    const res = await api.get<Expense[]>('/expenses');
    return res.data;
  },
  create: async (data: { amount: number; category: string; date: string; description?: string }) => {
    const res = await api.post<Expense>('/expenses', data);
    return res.data;
  },
  delete: async (id: string) => {
    await api.delete(`/expenses/${id}`);
  }
};

// Budget Services
export const budgetService = {
  getAll: async (month_year?: string) => {
    const res = await api.get<Budget[]>('/budgets', { params: { month_year } });
    return res.data;
  },
  create: async (data: { category: string; monthly_limit: number; month_year: string }) => {
    const res = await api.post<Budget>('/budgets', data);
    return res.data;
  },
  delete: async (id: string) => {
    await api.delete(`/budgets/${id}`);
  }
};

// Document Services
export const documentService = {
  getAll: async () => {
    const res = await api.get<DocumentItem[]>('/documents');
    return res.data;
  },
  upload: async (file: File, document_type: string = 'tax_document') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('document_type', document_type);
    const res = await api.post<DocumentItem>('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
  delete: async (id: string) => {
    await api.delete(`/documents/${id}`);
  }
};

// Copilot Services
export const copilotService = {
  sendMessage: async (message: string, conversation_id?: string, tax_year_filter?: string) => {
    const res = await api.post<{ conversation_id: string; message: ChatMessage }>('/copilot/chat', {
      message,
      conversation_id,
      tax_year_filter
    });
    return res.data;
  },
  getConversations: async () => {
    const res = await api.get<Conversation[]>('/copilot/conversations');
    return res.data;
  },
  getConversation: async (id: string) => {
    const res = await api.get<Conversation>(`/copilot/conversations/${id}`);
    return res.data;
  },
  deleteConversation: async (id: string) => {
    await api.delete(`/copilot/conversations/${id}`);
  }
};

// Tax Services
export const taxService = {
  getEstimate: async (annual_income: number, filing_status: string, deductions: number, tax_year: string) => {
    const res = await api.post<TaxEstimate>('/tax/estimate', {
      annual_income,
      filing_status,
      deductions,
      tax_year
    });
    return res.data;
  },
  searchKnowledge: async (query: string, tax_year: string = '2024') => {
    const res = await api.post('/tax/search', { query, tax_year });
    return res.data;
  }
};
