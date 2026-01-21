import { retry, createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { setError, setLoading, setCredentials } from '../auth/authSlice';

const baseUrl =
  import.meta.env.MODE === 'development'
    ? 'http://localhost:5000/api/'
    : 'https://api.mikijewel.com/api/';

// Create a base query
const baseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_SERVER_URI! || baseUrl,
});

// Add retry logic to the base query
const baseQueryWithRetry = retry(baseQuery, { maxRetries: 2 });

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithRetry,
  endpoints: (builder) => ({
    loadUser: builder.query({
      query: () => ({
        url: 'user/me',
        method: 'GET',
        credentials: 'include' as const,
      }),
      async onQueryStarted(arg, { queryFulfilled, dispatch }) {
        try {
          dispatch(setLoading(true));
          const result = await queryFulfilled;
          if (result?.data?.data) {
            dispatch(setCredentials(result.data.data));
          }
        } catch (error: any) {
          dispatch(setError(error.message || 'Failed to load user'));
        } finally {
          dispatch(setLoading(false));
        }
      },
    }),
  }),
});

export const { useLoadUserQuery } = apiSlice;
