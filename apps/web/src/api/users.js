import client from './client';

const BASE = '/users';

export const getAll = () => client.get(BASE).then(r => r.data);
export const getOne = (id) => client.get(`${BASE}/${id}`).then(r => r.data);
export const create = (data) => client.post(BASE, data).then(r => r.data);
export const update = (id, data) => client.put(`${BASE}/${id}`, data).then(r => r.data);
export const remove = (id) => client.delete(`${BASE}/${id}`).then(r => r.data);
export const changePassword = (data) => client.post(`${BASE}/change-password`, data).then(r => r.data);
