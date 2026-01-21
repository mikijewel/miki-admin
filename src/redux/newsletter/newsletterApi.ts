import { apiSlice } from '../api/apiSlice';

export const newsletterApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAllNewsletters: builder.query({
      query: () => ({
        url: 'newsletter/getAll',
        method: 'GET',
        credentials: 'include' as const,
      }),
    })   
  }),
});

export const {
  useGetAllNewslettersQuery  
} = newsletterApi;
