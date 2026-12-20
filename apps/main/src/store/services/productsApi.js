import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.sanoraplus.com/flowers/api';

export const productsApi = createApi({
  reducerPath: 'productsApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE }),
  endpoints: (builder) => ({
    getProducts: builder.query({
      keepUnusedDataFor: 0,
      query: ({ page = 1, limit = 12, search = '', type = '', categories = [] } = {}) => {
        const params = new URLSearchParams({ page, limit });
        if (search) params.set('search', search);
        if (type) params.set('type', type);
        if (categories && categories.length > 0) params.set('category', categories.join(','));
        return `/products?${params.toString()}`;
      },
    }),
    getProductById: builder.query({
      query: (id) => `/products/${id}`,
    }),
  }),
});

export const { useGetProductsQuery, useGetProductByIdQuery } = productsApi;
