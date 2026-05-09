import { api } from './auth';

export const fetchItems = async (search = '', type = '') => {
  const params = {};
  if (search) params.search = search;
  if (type) params.type = type;
  const res = await api.get('/items', { params });
  return res.data.data;
};

export const fetchItemById = async (id) => {
  const res = await api.get(`/items/${id}`);
  return res.data.data;
};

export const createItem = async (formData) => {
  const res = await api.post('/items', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
};

export const updateItem = async (id, data) => {
  const res = await api.put(`/items/${id}`, data);
  return res.data.data;
};

export const deleteItem = async (id) => {
  await api.delete(`/items/${id}`);
};
