import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../store/api';

export const notificationApi = createApi({
  reducerPath: 'notificationApi',
  baseQuery: baseQuery,
  tagTypes: ['Notification'],
  endpoints: (builder) => ({
    
    // Récupère les 50 dernières notifications de l'utilisateur (triées du plus récent au plus ancien)
    getNotifications: builder.query<{ member: any[]; totalItems: number }, void>({
      query: () => '/notifications?order[createdAt]=desc&itemsPerPage=50',
      providesTags: ['Notification'],
    }),

    // Marquer une notification comme lue (PATCH)
    markAsRead: builder.mutation<any, number>({
      query: (id) => ({
        url: `/notifications/${id}`,
        method: 'PATCH',
        headers: { 'Content-Type': 'application/merge-patch+json' },
        body: JSON.stringify({ estLue: true }),
      }),
      invalidatesTags: ['Notification'],
    }),

  }),
});

export const {
  useGetNotificationsQuery,
  useMarkAsReadMutation,
} = notificationApi;
