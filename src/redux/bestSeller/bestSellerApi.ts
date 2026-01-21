import { apiSlice } from '../api/apiSlice';

export const bestSellerApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createBestSeller: builder.mutation({
      query: (data) => ({
        url: 'best-seller/create',
        method: 'POST',
        body: data,
        credentials: 'include' as const,
      }),
    }),
    getAllBestSellers: builder.query({
      query: () => ({
        url: 'best-seller/get-all',
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
    editBestSeller: builder.mutation({
      query: ({ id, data }) => ({
        url: `best-seller/edit/${id}`,
        method: 'PUT',
        body: data,
        credentials: 'include' as const,
      }),
    }),
  }),
});

export const { useCreateBestSellerMutation, useGetAllBestSellersQuery, useEditBestSellerMutation } =
  bestSellerApi;
