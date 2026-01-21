import { apiSlice } from '../api/apiSlice';

export const productApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createProduct: builder.mutation({
      query: (data) => ({
        url: 'product/create',
        method: 'POST',
        body: data,
        credentials: 'include' as const,
      }),
    }),
    deleteProduct: builder.mutation({
      query: (id) => ({
        url: `product/delete/${id}`,
        method: 'DELETE',
        credentials: 'include' as const,
      }),
    }),
    editProduct: builder.mutation({
      query: ({ id, data }) => ({
        url: `product/edit/${id}`,
        method: 'PUT',
        body: data,
        credentials: 'include' as const,
      }),
    }),
    getAllProducts: builder.query({
      query: () => ({
        url: 'product/admin-products',
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
    getProduct: builder.query({
      query: (id) => ({
        url: `product/admin/${id}`,
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
    getAnalytics: builder.query({
      query: () => ({
        url: 'analytics/dashboard',
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
  }),
});

export const {
  useCreateProductMutation,
  useGetAllProductsQuery,
  useDeleteProductMutation,
  useEditProductMutation,
  useGetProductQuery,
  useGetAnalyticsQuery,
} = productApi;
