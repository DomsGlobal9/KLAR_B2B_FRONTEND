import API from './api';

export const markupService = {
  getMyMarkup: async () => {
    const response = await API.get('/b2b/markup/my-markup');
    return response.data;
  },

  addMarkup: async (data: any) => {
    const response = await API.post('/b2b/markup/add', data);
    return response.data;
  },

  bulkUpdate: async (data: any) => {
    const response = await API.put('/b2b/markup/bulk-update', data);
    return response.data;
  },

  deleteMarkup: async (serviceType: string) => {
    const response = await API.delete(`/b2b/markup/${serviceType}`);
    return response.data;
  }
};