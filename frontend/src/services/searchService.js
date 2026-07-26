import api from './api';

export const searchService = {
  async search(query, workspaceId) {
    const res = await api.get('/search', { params: { q: query, workspace_id: workspaceId } });
    return res.data;
  }
};
