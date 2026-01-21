import { apiSlice } from '../api/apiSlice';

export const featureProductApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createFeatureProduct: builder.mutation({
      query: (data) => ({
        url: 'feature-product/create',
        method: 'POST',
        body: data,
        credentials: 'include' as const,
      }),
    }),
    getAllFeatureProducts: builder.query({
      query: () => ({
        url: 'feature-product/all-feature-products',
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
    deleteFeatureProduct: builder.mutation({
      query: (id) => ({
        url: `feature-product/delete/${id}`,
        method: 'DELETE',
        credentials: 'include' as const,
      }),
    }),
    editFeatureProduct: builder.mutation({
      query: ({ id, data }) => ({
        url: `feature-product/edit/${id}`,
        method: 'PUT',
        body: data,
        credentials: 'include' as const,
      }),
    }),
  }),
});

export const {
  useCreateFeatureProductMutation,
  useGetAllFeatureProductsQuery,
  useDeleteFeatureProductMutation,
  useEditFeatureProductMutation,
} = featureProductApi;
