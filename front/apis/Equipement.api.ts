import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../store/api';

export const equipementApi = createApi({
  reducerPath: 'equipementApi',
  baseQuery: baseQuery,
  tagTypes: ['Materiel'],
    endpoints: (builder) => ({

    createEquipement: builder.mutation({
    query: (data) => ({
    url: '/equipements',
    method: 'POST',
    body: data,
  }),
  invalidatesTags: ['Materiel'],
   }),
 }),
});
export const {
    useCreateEquipementMutation,
} = equipementApi;