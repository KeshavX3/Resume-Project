import api from './api';

export const dashboardService = {
  async getStats(workspaceId) {
    const res = await api.get('/dashboard/stats', { params: { workspace_id: workspaceId } });
    return res.data;
  },

  async getActivities(workspaceId, limit = 15) {
    const res = await api.get('/dashboard/activities', { params: { workspace_id: workspaceId, limit } });
    return res.data;
  }
};
