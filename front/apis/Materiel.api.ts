import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../store/api';

export const materielApi = createApi({
  reducerPath: 'materielApi',
  baseQuery: baseQuery,
  tagTypes: ['Materiel'],
    endpoints: (builder) => ({

//  getMateriels: builder.query<
//       { member: any[]; totalItems: number },
//       { page?: number; itemsPerPage?: number }
//     >({
//      query: ({ page = 1, itemsPerPage = 10 }) =>
//     `/materiels?page=${page}&itemsPerPage=${itemsPerPage}`,
//       providesTags: ['Materiel'],
//     }),


  getMateriels: builder.query({
  query: ({
    page = 1,
    itemsPerPage = 10,
    nom = "",
    prixMin = "",
    prixMax = "",
  }) => {
    const params = new URLSearchParams();

    params.append("page", String(page));
    params.append("itemsPerPage", String(itemsPerPage));

    if (nom) {
      params.append("nom", nom);
    }

    if (prixMin) {
      params.append("prixUnitaire[gte]", String(prixMin));
    }

    if (prixMax) {
      params.append("prixUnitaire[lte]", String(prixMax));
    }

    return `/materiels?${params.toString()}`;
  },

  providesTags: ["Materiel"],
}),


      // UPDATE (PATCH - API Platform)
  updateMateriel: builder.mutation<any, { id: number; categorie: string; data: any }>({
  query: ({ id, categorie, data }) => {
    const routeMap: Record<string, string> = {
      equipement: 'equipements',
      fourniture: 'fournitures',
      cuisine: 'cuisines',
      menage: 'menages',
    };
    return {
      url: `/${routeMap[categorie] ?? 'materiels'}/${id}`,
      method: 'PATCH',
      headers: { 'Content-Type': 'application/merge-patch+json' },
      body: JSON.stringify(data),  
    };
  },
  invalidatesTags: ['Materiel'],
}),
   // DELETE
    deleteMateriel: builder.mutation<void, { id: number; categorie: string }>({
      query: ({ id, categorie }) => {
        const routeMap: Record<string, string> = {
          equipement: 'equipements',
          fourniture: 'fournitures',
          cuisine:    'cuisines',
          menage:     'menages',
        };
        return { url: `/${routeMap[categorie] ?? 'materiels'}/${id}`, method: 'DELETE' };
      },
      invalidatesTags: ['Materiel'],
    }),
        
}),
});
export const {
    useGetMaterielsQuery,
    useUpdateMaterielMutation,
    useDeleteMaterielMutation,
} = materielApi;



