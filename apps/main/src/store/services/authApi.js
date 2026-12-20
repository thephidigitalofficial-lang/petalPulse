import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.sanoraplus.com/flowers/api';

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE }),
  endpoints: (builder) => ({
    signup: builder.mutation({
      query: (body) => ({ url: '/users/signup', method: 'POST', body }),
    }),
    login: builder.mutation({
      query: (body) => ({ url: '/users/login', method: 'POST', body }),
    }),
    verifyOtp: builder.mutation({
      query: (body) => ({ url: '/users/verify-otp', method: 'POST', body }),
    }),
    forgotPassword: builder.mutation({
      query: (body) => ({ url: '/users/forgot-password', method: 'POST', body }),
    }),
    resetPassword: builder.mutation({
      query: (body) => ({ url: '/users/reset-password', method: 'POST', body }),
    }),
  }),
});

export const { useSignupMutation, useLoginMutation, useVerifyOtpMutation, useForgotPasswordMutation, useResetPasswordMutation } = authApi;
