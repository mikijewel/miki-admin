import { apiSlice } from '../api/apiSlice';
import { logout, setError, setLoading, setCredentials } from './authSlice';

const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: 'user/admin-login',
        method: 'POST',
        body: credentials,
        credentials: 'include' as const,
        withCredentials: true,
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
    logout: builder.mutation({
      query: (arg) => ({
        url: 'user/admin-logout',
        method: 'GET',
        credentials: 'include' as const,
      }),
      async onQueryStarted(arg, { dispatch }) {
        dispatch(logout());
      },
    }),
  }),
});
export const { useLoginMutation, useLogoutMutation } = authApi;
