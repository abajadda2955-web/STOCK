import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../store/api';

export const menageApi = createApi({
  reducerPath: 'menageApi',
  baseQuery: baseQuery,
  tagTypes: ['Materiel'],
    endpoints: (builder) => ({

    createMenage: builder.mutation({
    query: (data) => ({
    url: '/menages',
    method: 'POST',
    body: data,
  }),
  invalidatesTags: ['Materiel'],
   }),
 }),
});
export const {
    useCreateMenageMutation,
} = menageApi;