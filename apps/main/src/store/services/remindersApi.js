import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://api.sanoraplus.com/flowers/api';

export const remindersApi = createApi({
  reducerPath: 'remindersApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE,
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.token;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ['Reminder'],
  endpoints: (builder) => ({
    getReminders: builder.query({
      query: () => '/reminders',
      providesTags: ['Reminder'],
    }),
    createReminder: builder.mutation({
      query: (body) => ({ url: '/reminders', method: 'POST', body }),
      invalidatesTags: ['Reminder'],
    }),
    updateReminder: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/reminders/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Reminder'],
    }),
    deleteReminder: builder.mutation({
      query: (id) => ({ url: `/reminders/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Reminder'],
    }),
  }),
});

export const {
  useGetRemindersQuery,
  useCreateReminderMutation,
  useUpdateReminderMutation,
  useDeleteReminderMutation,
} = remindersApi;
