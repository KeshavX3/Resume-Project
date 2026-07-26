import api from './api';

export const workspaceService = {
  async getWorkspaces() {
    const res = await api.get('/workspaces');
    return res.data;
  },

  async getWorkspace(id) {
    const res = await api.get(`/workspaces/${id}`);
    return res.data;
  },

  async createWorkspace(data) {
    const res = await api.post('/workspaces', data);
    return res.data;
  },

  async updateWorkspace(id, data) {
    const res = await api.put(`/workspaces/${id}`, data);
    return res.data;
  },

  async deleteWorkspace(id) {
    const res = await api.delete(`/workspaces/${id}`);
    return res.data;
  },

  async getMembers(workspaceId) {
    const res = await api.get(`/workspaces/${workspaceId}/members`);
    return res.data;
  },

  async addMember(workspaceId, data) {
    const res = await api.post(`/workspaces/${workspaceId}/members`, data);
    return res.data;
  },

  async updateMemberRole(workspaceId, userId, role) {
    const res = await api.put(`/workspaces/${workspaceId}/members/${userId}/role`, { role });
    return res.data;
  },

  async removeMember(workspaceId, userId) {
    const res = await api.delete(`/workspaces/${workspaceId}/members/${userId}`);
    return res.data;
  }
};
