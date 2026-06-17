import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../store/api';

export const statsApi = createApi({
  reducerPath: 'statsApi',
  baseQuery: baseQuery,
  tagTypes: ['Stats'],
  endpoints: (builder) => ({

    getStatsAdmin: builder.query<{
      totalMateriels: number;
      totalUtilisateurs: number;
      totalMouvements: number;
      totalDemandes: number;
      demandesParStatut: Record<string, number>;
    }, void>({
      query: () => '/stats/admin',
      providesTags: ['Stats'],
    }),

    getStatsResponsable: builder.query<{
      demandesATraiter: number;
      demandesApprouvesMois: number;
      totalMateriels: number;
      materielsParCategorie: Record<string, number>;
      mesDemandes: number;
    }, void>({
      query: () => '/stats/responsable',
      providesTags: ['Stats'],
    }),

    getStatsEmploye: builder.query<{
      totalDemandes: number;
      demandesParStatut: Record<string, number>;
      attributionsActives: number;
      dernieresDemandes: Array<{
        id: number;
        statut: string;
        priorite: string;
        created_at: string;
      }>;
    }, void>({
      query: () => '/stats/employe',
      providesTags: ['Stats'],
    }),

  }),
});

export const {
  useGetStatsAdminQuery,
  useGetStatsResponsableQuery,
  useGetStatsEmployeQuery,
} = statsApi;