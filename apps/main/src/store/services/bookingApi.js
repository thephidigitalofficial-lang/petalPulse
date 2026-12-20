import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.sanoraplus.com/flowers/api';

export const bookingApi = createApi({
  reducerPath: 'bookingApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE,
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  endpoints: (builder) => ({
    initiateOrder: builder.mutation({
      query: (body) => ({ url: '/booking/initiate', method: 'POST', body }),
    }),
    verifyPayment: builder.mutation({
      query: (body) => ({ url: '/booking/verify', method: 'POST', body }),
    }),
  }),
});

export const { useInitiateOrderMutation, useVerifyPaymentMutation } = bookingApi;
