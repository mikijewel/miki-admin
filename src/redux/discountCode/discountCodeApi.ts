import { apiSlice } from '../api/apiSlice';

export const discountCodeApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createDiscountCode: builder.mutation({
      query: (data) => ({
        url: 'discount-code/create',
        method: 'POST',
        body: data,
        credentials: 'include' as const,
      }),
    }),
    editDiscountCode: builder.mutation({
      query: ({ id, data }) => ({
        url: `discount-code/edit/${id}`,
        method: 'PUT',
        body: data,
        credentials: 'include' as const,
      }),
    }),
    deleteDiscountCode: builder.mutation({
      query: (id) => ({
        url: `discount-code/delete/${id}`,
        method: 'DELETE',
        credentials: 'include' as const,
      }),
    }),
    getAllDiscountCodes: builder.query({
      query: () => ({
        url: 'discount-code/all-codes',
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
    getDiscountCodeById: builder.query({
      query: (id) => ({
        url: `discount-code/${id}`,
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
  }),
});

export const {
  useCreateDiscountCodeMutation,
  useEditDiscountCodeMutation,
  useDeleteDiscountCodeMutation,
  useGetAllDiscountCodesQuery,
  useGetDiscountCodeByIdQuery,
} = discountCodeApi;
