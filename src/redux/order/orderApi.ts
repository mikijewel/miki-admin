import { ORDER_STATUS } from 'src/constant';

import { apiSlice } from '../api/apiSlice';

export const orderApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAllOrders: builder.query({
      query: () => ({
        url: 'order/all-orders',
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
    getOrderById: builder.query({
      query: (id: string) => ({
        url: `order/getOrder/${id}`,
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
    updateOrderStatus: builder.mutation({
      query: ({ id, status, shipmentId }) => ({
        url: `order/update-status/${id}`,
        method: 'PATCH',
        body: { status, shipmentId },
        credentials: 'include' as const,
      }),
    }),
    getReturnOrders: builder.query({
      query: () => ({
        url: `order/get-orders/${ORDER_STATUS.RETURNED}`,
        method: 'GET',
        credentials: 'include' as const,
      }),
    }),
  }),
});

export const {
  useGetAllOrdersQuery,
  useGetOrderByIdQuery,
  useUpdateOrderStatusMutation,
  useGetReturnOrdersQuery,
} = orderApi;
