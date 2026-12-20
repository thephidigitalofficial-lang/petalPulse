import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.sanoraplus.com/flowers/api';

export const cartApi = createApi({
  reducerPath: 'cartApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE,
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['Cart'],
  endpoints: (builder) => ({
    getCart: builder.query({
      query: (userId) => `/cart/${userId}`,
      providesTags: ['Cart'],
    }),
    addCartItem: builder.mutation({
      query: ({ userId, ...body }) => ({
        url: `/cart/${userId}/items`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Cart'],
    }),
    updateCartItem: builder.mutation({
      query: ({ userId, itemId, ...body }) => ({
        url: `/cart/${userId}/items/${itemId}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Cart'],
    }),
    removeCartItem: builder.mutation({
      query: ({ userId, itemId }) => ({
        url: `/cart/${userId}/items/${itemId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
    }),
    addCartItemAddOn: builder.mutation({
      query: ({ userId, itemId, addOnId, quantity }) => ({
        url: `/cart/${userId}/items/${itemId}/addons`,
        method: 'POST',
        body: { addOnId, quantity },
      }),
      invalidatesTags: ['Cart'],
    }),
    updateCartItemAddOn: builder.mutation({
      query: ({ userId, itemId, addOnItemId, quantity }) => ({
        url: `/cart/${userId}/items/${itemId}/addons/${addOnItemId}`,
        method: 'PUT',
        body: { quantity },
      }),
      invalidatesTags: ['Cart'],
    }),
    removeCartItemAddOn: builder.mutation({
      query: ({ userId, itemId, addOnItemId }) => ({
        url: `/cart/${userId}/items/${itemId}/addons/${addOnItemId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
    }),
  }),
});

export const {
  useGetCartQuery,
  useAddCartItemMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useAddCartItemAddOnMutation,
  useUpdateCartItemAddOnMutation,
  useRemoveCartItemAddOnMutation,
} = cartApi;
