import { apiSlice } from '../api/apiSlice';

export const globalDiscountApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createGlobalDiscount: builder.mutation({
      query: (data) => ({
        url: 'global-discount/create',
        method: 'POST',
        body: data,
        credentials: 'include' as const,
      }),
    }),
    editGlobalDiscount: builder.mutation({
      query: ({ id, data }) => ({
        url: `global-discount/edit/${id}`,
        method: 'PUT',
        body: data,
        credentials: 'include' as const,
      }),
    }),
    deleteGlobalDiscount: builder.mutation({
      query: (id) => ({
        url: `global-discount/delete/${id}`,
        method: 'DELETE',
        credentials: 'include' as const,
      }),
    }),
    getAllGlobalDiscounts: builder.query({
      query: () => ({
        url: 'global-discount/all-discounts',
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
    getGlobalDiscountById: builder.query({
      query: (id) => ({
        url: `global-discount/admin/${id}`,
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
    getActiveGlobalDiscount: builder.query({
      query: () => ({
        url: 'global-discount/active',
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
  }),
});

export const {
  useCreateGlobalDiscountMutation,
  useEditGlobalDiscountMutation,
  useDeleteGlobalDiscountMutation,
  useGetAllGlobalDiscountsQuery,
  useGetGlobalDiscountByIdQuery,
  useGetActiveGlobalDiscountQuery,
} = globalDiscountApi;
