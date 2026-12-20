import client from './client';

const BASE = '/cart';

export const getCart = (userId) => client.get(`${BASE}/${userId}`).then(r => r.data);
export const addItem = (userId, data) => client.post(`${BASE}/${userId}/items`, data).then(r => r.data);
export const updateItem = (userId, itemId, data) => client.put(`${BASE}/${userId}/items/${itemId}`, data).then(r => r.data);
export const removeItem = (userId, itemId) => client.delete(`${BASE}/${userId}/items/${itemId}`).then(r => r.data);
export const clearCart = (userId) => client.delete(`${BASE}/${userId}`).then(r => r.data);
