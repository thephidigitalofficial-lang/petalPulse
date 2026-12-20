import client from './client';

const BASE = '/refunds';

export const getAll = (params) => client.get(BASE, { params }).then(r => r.data);
export const getOne = (id) => client.get(`${BASE}/${id}`).then(r => r.data);
export const updateStatus = (id, data) => client.patch(`${BASE}/${id}/status`, data).then(r => r.data);
export const remove = (id) => client.delete(`${BASE}/${id}`).then(r => r.data);
