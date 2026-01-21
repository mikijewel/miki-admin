import { apiSlice } from '../api/apiSlice';

export const subCategoryApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createSubCategory: builder.mutation({
      query: (data) => ({
        url: 'subCategory/create',
        method: 'POST',
        body: data,
        credentials: 'include' as const,
      }),
    }),
    deleteSubCategory: builder.mutation({
      query: (id) => ({
        url: `subCategory/delete/${id}`,
        method: 'DELETE',
        credentials: 'include' as const,
      }),
    }),
    editSubCategory: builder.mutation({
      query: ({ id, data }) => ({
        url: `subCategory/edit/${id}`,
        method: 'PUT',
        body: data,
        credentials: 'include' as const,
      }),
    }),
    getAllSubCategories: builder.query({
      query: () => ({
        url: 'subCategory/allSubCategories',
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
  }),
});

export const {
  useCreateSubCategoryMutation,
  useGetAllSubCategoriesQuery,
  useDeleteSubCategoryMutation,
  useEditSubCategoryMutation,
} = subCategoryApi;
