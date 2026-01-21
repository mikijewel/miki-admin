import { apiSlice } from '../api/apiSlice';

export const goldPriceApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createPrices: builder.mutation({
      query: (data) => ({
        url: 'price/createGold',
        method: 'POST',
        body: data,
        credentials: 'include' as const,
      }),
    }),
    getAllPrices: builder.query({
      query: () => ({
        url: 'price/getGold',
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
    
    editPrices: builder.mutation({
      query: ({ id, data }) => ({
        url: `price/editGold/${id}`,
        method: 'PUT',
        body: data,
        credentials: 'include' as const,
      }),
    }),
  }),
});

export const {
  useCreatePricesMutation,
  useGetAllPricesQuery,
  useEditPricesMutation,
} = goldPriceApi;
