import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQuery } from '../store/api';

export const cuisineApi = createApi({
  reducerPath: 'cuisineApi',
  baseQuery: baseQuery,
  tagTypes: ['Materiel'],
    endpoints: (builder) => ({

    createCuisine: builder.mutation({
    query: (data) => ({
    url: '/cuisines',
    method: 'POST',
    body: data,
  }),
  invalidatesTags: ['Materiel'],
   }),
 }),
});
export const {
    useCreateCuisineMutation,
} = cuisineApi;