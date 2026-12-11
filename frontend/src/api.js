import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

// --- Task Management APIs ---
export const getUsers = async () => {
  const response = await api.get('/users');
  return response.data;
};

export const createUser = async (user) => {
  const response = await api.post('/users', user);
  return response.data;
};

export const getTasks = async () => {
  const response = await api.get('/tasks');
  return response.data;
};

export const createTaskForUser = async (userId, task) => {
  const response = await api.post(`/users/${userId}/tasks`, task);
  return response.data;
};

export const completeTask = async (taskId) => {
  const response = await api.put(`/tasks/${taskId}/complete`);
  return response.data;
};

export const deleteTask = async (taskId) => {
  const response = await api.delete(`/tasks/${taskId}`);
  return response.data;
};

// --- Knowledge & RAG APIs ---
export const uploadDocument = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const getDocuments = async () => {
  const response = await api.get('/documents');
  return response.data;
};

export const deleteDocument = async (id) => {
  const response = await api.delete(`/documents/${id}`);
  return response.data;
};

export const askRagQuestion = async (question) => {
  const response = await api.post('/rag/ask', { question });
  return response.data;
};
