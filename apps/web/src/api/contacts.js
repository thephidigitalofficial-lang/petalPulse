import client from './client';

const BASE = '/contacts';

export const getAll = (params) => client.get(BASE, { params }).then(r => r.data);
export const updateStatus = (id, status) => client.patch(`${BASE}/${id}/status`, { status }).then(r => r.data);
export const remove = (id) => client.delete(`${BASE}/${id}`).then(r => r.data);
