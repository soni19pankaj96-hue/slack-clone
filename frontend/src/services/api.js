import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: async (data) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  login: async (data) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },
};

export const workspacesAPI = {
  getAll: async () => {
    const response = await api.get('/workspaces');
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/workspaces', data);
    return response.data;
  },
  getOne: async (id) => {
    const response = await api.get(`/workspaces/${id}`);
    return response.data;
  },
};

export const channelsAPI = {
  getAll: async (workspaceId) => {
    const response = await api.get(`/channels?workspaceId=${workspaceId}`);
    return response.data;
  },
  create: async (data) => {
    const response = await api.post('/channels', data);
    return response.data;
  },
  getOne: async (id) => {
    const response = await api.get(`/channels/${id}`);
    return response.data;
  },
};

export const messagesAPI = {
  getAll: async (channelId, cursor, limit = 50) => {
    const params = new URLSearchParams();
    if (cursor) params.append('cursor', cursor);
    if (limit) params.append('limit', limit);
    const response = await api.get(`/messages/channel/${channelId}?${params}`);
    return response.data;
  },
  markAsRead: async (messageId) => {
    const response = await api.post(`/messages/${messageId}/read`);
    return response.data;
  },
  getReadReceipts: async (messageId) => {
    const response = await api.get(`/messages/${messageId}/read-receipts`);
    return response.data;
  },
};

export default api;
