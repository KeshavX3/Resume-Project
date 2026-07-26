import api from './api';

export const taskService = {
  async getProjectTasks(projectId, params = {}) {
    const res = await api.get(`/projects/${projectId}/tasks`, { params });
    return res.data;
  },

  async getWorkspaceTasks(workspaceId, params = {}) {
    const res = await api.get(`/workspaces/${workspaceId}/all-tasks`, { params });
    return res.data;
  },

  async createTask(projectId, data) {
    const res = await api.post(`/projects/${projectId}/tasks`, data);
    return res.data;
  },

  async updateTask(id, data) {
    const res = await api.put(`/tasks/${id}`, data);
    return res.data;
  },

  async updateTaskStatus(id, status) {
    const res = await api.patch(`/tasks/${id}/status`, { status });
    return res.data;
  },

  async deleteTask(id) {
    const res = await api.delete(`/tasks/${id}`);
    return res.data;
  }
};
