import client from './client';

export const getCharges = () => client.get('/payment-config').then((r) => r.data);
export const createCharge = (data) => client.post('/payment-config', data).then((r) => r.data);
export const updateCharge = (id, data) => client.put(`/payment-config/${id}`, data).then((r) => r.data);
export const deleteCharge = (id) => client.delete(`/payment-config/${id}`).then((r) => r.data);
