import client from './client';

const BASE = '/products';

export const getAll = (params = {}) => client.get(BASE, { params }).then(r => r.data);
export const getOne = (id) => client.get(`${BASE}/${id}`).then(r => r.data);
export const create = (data) => client.post(BASE, data).then(r => r.data);
export const update = (id, data) => client.put(`${BASE}/${id}`, data).then(r => r.data);
export const remove = (id) => client.delete(`${BASE}/${id}`).then(r => r.data);
