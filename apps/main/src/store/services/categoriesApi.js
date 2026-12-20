import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.sanoraplus.com/flowers/api';

export const categoriesApi = createApi({
  reducerPath: 'categoriesApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE }),
  endpoints: (builder) => ({
    getCategories: builder.query({
      query: () => '/categories',
    }),
  }),
});

export const { useGetCategoriesQuery } = categoriesApi;
