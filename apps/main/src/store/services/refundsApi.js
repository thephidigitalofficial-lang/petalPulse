import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.sanoraplus.com/flowers/api';

export const refundsApi = createApi({
  reducerPath: 'refundsApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE,
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['Refunds'],
  endpoints: (builder) => ({
    createRefundRequest: builder.mutation({
      query: (data) => ({ url: '/refunds', method: 'POST', body: data }),
      invalidatesTags: ['Refunds'],
    }),
    getUserRefunds: builder.query({
      query: (userId) => `/refunds?userId=${userId}`,
      providesTags: ['Refunds'],
    }),
  }),
});

export const { useCreateRefundRequestMutation, useGetUserRefundsQuery } = refundsApi;
