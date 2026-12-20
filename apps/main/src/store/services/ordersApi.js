import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.sanoraplus.com/flowers/api';

export const ordersApi = createApi({
  reducerPath: 'ordersApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE,
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['Orders'],
  endpoints: (builder) => ({
    getUserOrders: builder.query({
      query: (userId) => `/users/${userId}/orders`,
      providesTags: ['Orders'],
    }),
    getGroupOrders: builder.query({
      query: ({ userId, groupId }) => `/users/${userId}/orders?groupId=${encodeURIComponent(groupId)}`,
      providesTags: (_r, _e, { groupId }) => [{ type: 'Orders', id: groupId }],
    }),
    getUserOrder: builder.query({
      query: ({ userId, orderId }) => `/users/${userId}/orders/${orderId}`,
      providesTags: (_r, _e, { orderId }) => [{ type: 'Orders', id: orderId }],
    }),
  }),
});

export const { useGetUserOrdersQuery, useGetGroupOrdersQuery, useGetUserOrderQuery } = ordersApi;
