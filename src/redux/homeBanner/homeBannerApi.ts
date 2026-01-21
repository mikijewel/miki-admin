import { apiSlice } from '../api/apiSlice';

export const homeBannerApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createHomeBanner: builder.mutation({
      query: (data) => ({
        url: 'home-banner/create',
        method: 'POST',
        body: data,
        credentials: 'include' as const,
      }),
    }),
    getAllHomeBanners: builder.query({
      query: () => ({
        url: 'home-banner/all-banners',
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
    deleteHomeBanner: builder.mutation({
      query: (id) => ({
        url: `home-banner/delete/${id}`,
        method: 'DELETE',
        credentials: 'include' as const,
      }),
    }),
    editHomeBanner: builder.mutation({
      query: ({ id, data }) => ({
        url: `home-banner/edit/${id}`,
        method: 'PUT',
        body: data,
        credentials: 'include' as const,
      }),
    }),
  }),
});

export const {
  useCreateHomeBannerMutation,
  useGetAllHomeBannersQuery,
  useDeleteHomeBannerMutation,
  useEditHomeBannerMutation,
} = homeBannerApi;
