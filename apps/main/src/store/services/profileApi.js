import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.sanoraplus.com/flowers/api';

export const profileApi = createApi({
  reducerPath: 'profileApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE,
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  endpoints: (builder) => ({
    uploadAvatar: builder.mutation({
      query: (formData) => ({
        url: '/upload',
        method: 'POST',
        body: formData,
      }),
    }),
    updateUser: builder.mutation({
      query: ({ userId, ...body }) => ({
        url: `/users/${userId}`,
        method: 'PUT',
        body,
      }),
    }),
    changePassword: builder.mutation({
      query: (body) => ({
        url: '/users/change-password',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const { useUploadAvatarMutation, useUpdateUserMutation, useChangePasswordMutation } = profileApi;
