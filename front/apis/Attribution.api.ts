import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../store/api';

export const attributionApi = createApi({
  reducerPath: 'attributionApi',
  baseQuery,
  tagTypes: ['Attribution'],
  endpoints: (builder) => ({

    getAttributions: builder.query<
      { member: any[]; totalItems: number },
      { page?: number; itemsPerPage?: number }
    >({
      query: ({ page = 1, itemsPerPage = 10 }) =>
        `/attributions?page=${page}&itemsPerPage=${itemsPerPage}`,
      providesTags: ['Attribution'],
    }),

    getAttribution: builder.query<any, number>({
      query: (id) => `/attributions/${id}`,
      providesTags: ['Attribution'],
    }),

    createAttribution: builder.mutation<any, any>({
      query: (data) => ({
        url: '/attributions',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: data,
      }),
      invalidatesTags: ['Attribution'],
    }),

    updateAttribution: builder.mutation<any, { id: number; data: any }>({
      query: ({ id, data }) => ({
        url: `/attributions/${id}`,
        method: 'PATCH',
        headers: { 'Content-Type': 'application/merge-patch+json' },
        body: JSON.stringify(data),
      }),
      invalidatesTags: ['Attribution'],
    }),

    // Restituer un équipement
    restituerAttribution: builder.mutation<any, number>({
      query: (id) => ({
        url: `/attributions/${id}`,
        method: 'PATCH',
        headers: { 'Content-Type': 'application/merge-patch+json' },
        body: JSON.stringify({ statut: 'restituee' }),
      }),
      invalidatesTags: ['Attribution'],
    }),

    deleteAttribution: builder.mutation<void, number>({
      query: (id) => ({ url: `/attributions/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Attribution'],
    }),
  }),
});

export const {
  useGetAttributionsQuery,
  useGetAttributionQuery,
  useCreateAttributionMutation,
  useUpdateAttributionMutation,
  useRestituerAttributionMutation,
  useDeleteAttributionMutation,
} = attributionApi;