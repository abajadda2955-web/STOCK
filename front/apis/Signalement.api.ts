import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../store/api';

export const signalementApi = createApi({
  reducerPath: 'signalementApi',
  baseQuery: baseQuery,
  tagTypes: ['Signalement'],
  endpoints: (builder) => ({

    getSignalements: builder.query<
      { member: any[]; totalItems: number },
      { page?: number; itemsPerPage?: number }
    >({
      query: ({ page = 1, itemsPerPage = 10 }) =>
        `/signalement_pannes?page=${page}&itemsPerPage=${itemsPerPage}`,
      providesTags: ['Signalement'],
    }),

    getSignalement: builder.query<any, number>({
      query: (id) => `/signalement_pannes/${id}`,
      providesTags: ['Signalement'],
    }),

    createSignalement: builder.mutation<any, any>({
      query: (data) => ({
        url: '/signalement_pannes',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }),
      invalidatesTags: ['Signalement'],
    }),

    updateSignalement: builder.mutation<any, { id: number; data: any }>({
      query: ({ id, data }) => ({
        url: `/signalement_pannes/${id}`,
        method: 'PATCH',
        headers: { 'Content-Type': 'application/merge-patch+json' },
        body: JSON.stringify(data),
      }),
      invalidatesTags: ['Signalement'],
    }),

    deleteSignalement: builder.mutation<void, number>({
      query: (id) => ({
        url: `/signalement_pannes/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Signalement'],
    }),

  }),
});

export const {
  useGetSignalementsQuery,
  useGetSignalementQuery,
  useCreateSignalementMutation,
  useUpdateSignalementMutation,
  useDeleteSignalementMutation,
} = signalementApi;