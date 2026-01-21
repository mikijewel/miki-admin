import type { Review } from 'src/types/review';

import React, { useState } from 'react';

import {
  Box,
  Card,
  Alert,
  Grid,
  Table,
  Avatar,
  Rating,
  Tooltip,
  MenuItem,
  TableRow,
  IconButton,
  TableBody,
  TableCell,
  TableHead,
  TextField,
  Pagination,
  Typography,
  TableContainer,
} from '@mui/material';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import DeleteConfirmation from 'src/components/confirmationDialog';
import { DashboardContent } from 'src/layouts/dashboard';
import {
  useGetAllReviewsQuery,
  useDeleteReviewMutation,
} from 'src/redux/review/reviewApi';

// ----------------------------------------------------------------------

const TABLE_HEAD = [
  { id: 'user', label: 'User' },
  { id: 'product', label: 'Product' },
  { id: 'order', label: 'Order' },
  { id: 'rating', label: 'Rating' },
  { id: 'comment', label: 'Comment' },
  { id: 'createdAt', label: 'Date' },
  { id: 'actions', label: 'Actions' },
];

// ----------------------------------------------------------------------

export function ReviewView() {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({
    rating: ''
  });
  const [confirmDialog, setConfirmDialog] = useState(false);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);

  const { data: reviewsData, isLoading, error } = useGetAllReviewsQuery({
    page: currentPage,
    limit: 20,
    ...(filters.rating && { rating: filters.rating }),
  },{
    refetchOnMountOrArgChange: true,    
  });

  const [deleteReview] = useDeleteReviewMutation();

  const handleDeleteReview = async () => {
    if (!selectedReview) return;
    
    try {
      await deleteReview(selectedReview._id).unwrap();
      setConfirmDialog(false);
      setSelectedReview(null);
    } catch (err: any) {
      console.error('Error deleting review:', err);
    }
  };

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
    setCurrentPage(1);
  };

  const handlePageChange = (event: React.ChangeEvent<unknown>, newPage: number) => {
    setCurrentPage(newPage);
  };

  if (error) {
    return (
      <DashboardContent>
        <Alert severity="error">
          Failed to load reviews. Please try again.
        </Alert>
      </DashboardContent>
    );
  }

  const reviews = reviewsData?.data || [];
  const pagination = reviewsData?.pagination || {};

  return (
    <DashboardContent>
      <Box display="flex" alignItems="center" mb={5}>
        <Typography variant="h4" flexGrow={1}>
          Review Management
        </Typography>
      </Box>

      <Card>
        {/* Filters */}
        <Box p={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                select
                label="Filter by Rating"
                value={filters.rating}
                onChange={(e) => handleFilterChange('rating', e.target.value)}
              >
                <MenuItem value="">All Ratings</MenuItem>
                <MenuItem value="5">5 Stars</MenuItem>
                <MenuItem value="4">4 Stars</MenuItem>
                <MenuItem value="3">3 Stars</MenuItem>
                <MenuItem value="2">2 Stars</MenuItem>
                <MenuItem value="1">1 Star</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </Box>

        <Scrollbar>
          <TableContainer sx={{ overflow: 'unset' }}>
            <Table sx={{ minWidth: 960 }}>
              <TableHead>
                <TableRow>
                  {TABLE_HEAD.map((head) => (
                    <TableCell key={head.id}>
                      {head.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Typography>Loading...</Typography>
                    </TableCell>
                  </TableRow>
                ) : reviews.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center">
                      <Typography>No reviews found</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  reviews.map((review: any) => (
                    <TableRow key={review._id} hover>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <Avatar
                            alt={`${review.userId?.firstName} ${review.userId?.lastName}`}
                            src={review.userId?.avatar}
                            sx={{ mr: 2 }}
                          >
                            {review.userId?.firstName?.[0]?.toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle2">
                              {`${review.userId?.firstName || ''} ${review.userId?.lastName || ''}`.trim() || 'Unknown User'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {review.userId?.email}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <Typography variant="subtitle2">
                          {review.productId?.name || 'Unknown Product'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          ID: {review.productId?.productId}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">
                          {review.orderId?.orderId || 'N/A'}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Rating value={review.rating} readOnly size="small" />
                        <Typography variant="body2" color="text.secondary">
                          {review.rating}/5
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography 
                          variant="body2" 
                          sx={{ 
                            maxWidth: 250,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {review.comment}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Tooltip title="Delete">
                          <IconButton 
                            onClick={() => {
                              setSelectedReview(review);
                              setConfirmDialog(true);
                            }}
                            sx={{ color: 'error.main' }}
                          >
                            <Iconify icon="solar:trash-bin-trash-bold" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Scrollbar>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <Box p={3}>
            <Pagination
              count={pagination.totalPages}
              page={currentPage}
              onChange={handlePageChange}
              color="primary"
              showFirstButton
              showLastButton
            />
          </Box>
        )}
      </Card>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmation
        open={confirmDialog}
        title="Are you sure you want to delete this review? This action cannot be undone."
        onClose={() => setConfirmDialog(false)}
        onConfirm={handleDeleteReview}
      />
    </DashboardContent>
  );
}
