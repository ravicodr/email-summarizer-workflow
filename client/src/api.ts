import axios from 'axios';
import { EmailSummary } from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const emailApi = {
  // Initialize database
  initDatabase: async () => {
    const response = await api.post('/init-db');
    return response.data;
  },

  // Process mock emails
  processEmails: async () => {
    const response = await api.post('/process-emails');
    return response.data;
  },

  // Get all summaries with optional filter
  getSummaries: async (category?: string): Promise<EmailSummary[]> => {
    const params = category && category !== 'All' ? { category } : {};
    const response = await api.get('/summaries', { params });
    return response.data;
  },

  // Get single summary
  getSummary: async (id: number): Promise<EmailSummary> => {
    const response = await api.get(`/summaries/${id}`);
    return response.data;
  },

  // Re-summarize email
  reSummarize: async (id: number) => {
    const response = await api.post(`/summaries/${id}/re-summarize`);
    return response.data;
  },

  // Delete summary
  deleteSummary: async (id: number) => {
    const response = await api.delete(`/summaries/${id}`);
    return response.data;
  },

  // Get categories
  getCategories: async (): Promise<string[]> => {
    const response = await api.get('/categories');
    return response.data;
  },

  // Export to CSV
  exportCsv: () => {
    window.open(`${API_BASE_URL}/summaries/export`, '_blank');
  },
};

export default api;
