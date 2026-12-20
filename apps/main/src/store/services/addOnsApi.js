import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.sanoraplus.com/flowers/api';

export const addOnsApi = createApi({
  reducerPath: 'addOnsApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE }),
  tagTypes: ['AddOns', 'AddOnCategories'],
  endpoints: (builder) => ({
    getActiveAddOns: builder.query({
      query: () => '/addons/active',
      providesTags: ['AddOns'],
    }),
    getAddOnCategories: builder.query({
      query: () => '/addon-categories?active=true',
      providesTags: ['AddOnCategories'],
    }),
  }),
});

export const { useGetActiveAddOnsQuery, useGetAddOnCategoriesQuery } = addOnsApi;
