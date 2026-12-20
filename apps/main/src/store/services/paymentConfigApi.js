import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.sanoraplus.com/flowers/api';

export const paymentConfigApi = createApi({
  reducerPath: 'paymentConfigApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE }),
  tagTypes: ['PaymentConfig'],
  endpoints: (builder) => ({
    getActiveCharges: builder.query({
      query: () => '/payment-config/active',
      providesTags: ['PaymentConfig'],
    }),
  }),
});

export const { useGetActiveChargesQuery } = paymentConfigApi;
