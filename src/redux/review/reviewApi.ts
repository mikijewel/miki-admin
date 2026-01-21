import { apiSlice } from '../api/apiSlice';

export const reviewApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAllReviews: builder.query({
      query: ({ page = 1, limit = 10, productId, userId, rating }) => {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
        });
        
        if (productId) params.append('productId', productId);
        if (userId) params.append('userId', userId);
        if (rating) params.append('rating', rating);

        return {
          url: `review/admin/all?${params.toString()}`,
          method: 'GET',
          credentials: 'include' as const,
        };
      },    
    }),
    
    getReview: builder.query({
      query: (reviewId) => ({
        url: `review/${reviewId}`,
        method: 'GET',
        credentials: 'include' as const,
      }),
     
    }),

    getProductReviews: builder.query({
      query: ({ productId, page = 1, limit = 10 }) => {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
        });

        return {
          url: `review/product/${productId}?${params.toString()}`,
          method: 'GET',
          credentials: 'include' as const,
        };
      },
     
    }),

    getUserReviews: builder.query({
      query: ({ userId, page = 1, limit = 10 }) => {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
        });

        return {
          url: `review/user/${userId}?${params.toString()}`,
          method: 'GET',
          credentials: 'include' as const,
        };
      },
    
    }),

    createReview: builder.mutation({
      query: (reviewData) => ({
        url: 'review/admin/create',
        method: 'POST',
        body: reviewData,
        credentials: 'include' as const,
      }),
     
    }),

    updateReview: builder.mutation({
      query: ({ reviewId, ...reviewData }) => ({
        url: `review/${reviewId}`,
        method: 'PUT',
        body: reviewData,
        credentials: 'include' as const,
      }),
     
    }),

    deleteReview: builder.mutation({
      query: (reviewId) => ({
        url: `review/${reviewId}`,
        method: 'DELETE',
        credentials: 'include' as const,
      }),
      
    }),

    canUserReview: builder.query({
      query: ({ orderId, productId, userId }) => {
        const params = new URLSearchParams({
          orderId,
          productId,
          userId,
        });

        return {
          url: `review/can-review?${params.toString()}`,
          method: 'GET',
          credentials: 'include' as const,
        };
      },
    }),
  }),
});

export const {
  useGetAllReviewsQuery,
  useGetReviewQuery,
  useGetProductReviewsQuery,
  useGetUserReviewsQuery,
  useCreateReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
  useCanUserReviewQuery,
} = reviewApi;
