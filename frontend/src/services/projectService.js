import api from './api';

export const projectService = {
  async getProjects(workspaceId, params = {}) {
    const res = await api.get(`/workspaces/${workspaceId}/projects`, { params });
    return res.data;
  },

  async getProject(id) {
    const res = await api.get(`/projects/${id}`);
    return res.data;
  },

  async createProject(workspaceId, data) {
    const res = await api.post(`/workspaces/${workspaceId}/projects`, data);
    return res.data;
  },

  async updateProject(id, data) {
    const res = await api.put(`/projects/${id}`, data);
    return res.data;
  },

  async deleteProject(id) {
    const res = await api.delete(`/projects/${id}`);
    return res.data;
  }
};
