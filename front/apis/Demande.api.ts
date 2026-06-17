import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../store/api';

export const demandeApi = createApi({
  reducerPath: 'demandeApi',
  baseQuery: baseQuery,
  tagTypes: ['Demande'],
  endpoints: (builder) => ({

    getDemandes: builder.query<
      { member: any[]; totalItems: number },
      { page?: number; itemsPerPage?: number;statut?: string }
    >({
      query: ({ page = 1, itemsPerPage = 10, statut }) => {
        const params = new URLSearchParams({
          page: String(page),
          itemsPerPage: String(itemsPerPage),
        });
        if (statut) params.append('statut', statut);
        return `/demandes?${params.toString()}`;
      },
      providesTags: ['Demande'],
    }),


    getDemande: builder.query<any, number>({
      query: (id) => `/demandes/${id}`,
      providesTags: ['Demande'],
    }),


      createDemande: builder.mutation<any, any>({
        query: (data) => ({
          url: '/demandes',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: data,
        }),
        invalidatesTags: ['Demande'],
      }),

    updateDemande: builder.mutation<any, { id: number; data: any }>({
      query: ({ id, data }) => ({
        url: `/demandes/${id}`,
        method: 'PATCH',
        headers: { 'Content-Type': 'application/merge-patch+json' },
        body: JSON.stringify(data),
      }),
      invalidatesTags: ['Demande'],
    }),

    actionDemande: builder.mutation<
      any,
      {
        id: number;
        action:
          | 'approuver_responsable'
          | 'refuser_responsable'
          | 'approuver_admin'
          | 'refuser_admin'
          | 'livrer';
        commentaire?: string;
      }
    >({
      query: ({ id, action, commentaire }) => ({
        url: `/demandes/${id}`,
        method: 'PATCH',
        headers: { 'Content-Type': 'application/merge-patch+json' },
        body: JSON.stringify({
          action,
          ...(commentaire ? { commentaire } : {}),
        }),
      }),
      invalidatesTags: ['Demande'],
    }),

    deleteDemande: builder.mutation<void, number>({
      query: (id) => ({
        url: `/demandes/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Demande'],
    }),

  }),
});

export const {
  useGetDemandesQuery,
  useGetDemandeQuery,
  useCreateDemandeMutation,
  useUpdateDemandeMutation,
  useActionDemandeMutation,
  useDeleteDemandeMutation,
} = demandeApi;