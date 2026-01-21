import { apiSlice } from '../api/apiSlice';

export const userApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAllUsers: builder.query({
      query: () => ({
        url: 'user/get-all-users',
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `user/delete-user/${id}`,
        method: 'DELETE',
        credentials: 'include' as const,
      }),
    }),
    updateUserStatus: builder.mutation<any, { userId: string; status: number }>({
      query: ({ userId, status }) => ({
        url: `user/${userId}/status`,
        method: 'PATCH',
        body: { status },
        credentials: 'include',
      }),
    }),
    addUser: builder.mutation({
      query: (user) => ({
        url: `user/add-user`,
        method: 'POST',
        body: user,
        credentials: 'include',
      }),
    }),
  }),
});

export const { useGetAllUsersQuery, useDeleteUserMutation, useUpdateUserStatusMutation, useAddUserMutation } = userApi;
