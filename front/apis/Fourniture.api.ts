import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../store/api';

export const fournitureApi = createApi({
  reducerPath: 'fournitureApi',
  baseQuery: baseQuery,
  tagTypes: ['Materiel'],
    endpoints: (builder) => ({

    createFourniture: builder.mutation({
    query: (data) => ({
    url: '/fournitures',
    method: 'POST',
    body: data,
  }),
  invalidatesTags: ['Materiel'],
   }),
 }),
});
export const {
    useCreateFournitureMutation,
} = fournitureApi;