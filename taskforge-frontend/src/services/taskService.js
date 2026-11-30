import api from './api';

export async function getTasks(params = {}) {
  const { data } = await api.get('/api/tasks', { params });
  return data;
}

export async function getMyTasks(params = {}) {
  const { data } = await api.get('/api/tasks/my-tasks', { params });
  return data;
}

export async function getTaskById(id) {
  const { data } = await api.get(`/api/tasks/${id}`);
  return data;
}

export async function createTask(payload) {
  const { data } = await api.post('/api/tasks', payload);
  return data;
}

export async function updateTask(id, payload) {
  const { data } = await api.put(`/api/tasks/${id}`, payload);
  return data;
}

export async function updateTaskStatus(id, payload) {
  const { data } = await api.patch(`/api/tasks/${id}/status`, payload);
  return data;
}

export async function deleteTask(id) {
  await api.delete(`/api/tasks/${id}`);
}