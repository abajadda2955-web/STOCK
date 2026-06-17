import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../store/api';

export const mouvementStockApi = createApi({
  reducerPath: 'mouvementStockApi',
  baseQuery,
  tagTypes: ['MouvementStock'],
  endpoints: (builder) => ({

    getMouvements: builder.query<
      { member: any[]; totalItems: number },
      { page?: number; itemsPerPage?: number; type?: string }
    >({
        query: ({ page = 1, itemsPerPage = 10, type }) => {
            const params = new URLSearchParams({
            page: String(page),
            itemsPerPage: String(itemsPerPage),
            });
            if (type) params.append('type', type);
            return `/mouvement_stocks?${params.toString()}`;
            },
      providesTags: ['MouvementStock'],
    }),

    createMouvement: builder.mutation<any, any>({
      query: (data) => ({
        url: '/mouvement_stocks',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: data,
      }),
      invalidatesTags: ['MouvementStock'],
    }),

    deleteMouvement: builder.mutation<void, number>({
      query: (id) => ({ url: `/mouvement_stocks/${id}`, method: 'DELETE' }),
      invalidatesTags: ['MouvementStock'],
    }),
  }),
});

export const {
  useGetMouvementsQuery,
  useCreateMouvementMutation,
  useDeleteMouvementMutation,
} = mouvementStockApi;