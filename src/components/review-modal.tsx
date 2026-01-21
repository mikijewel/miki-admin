import React, { useState } from 'react';

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Rating,
  TextField,
  Typography,
} from '@mui/material';

import { useCreateReviewMutation } from 'src/redux/review/reviewApi';

interface ReviewModalProps {
  open: boolean;
  onClose: () => void;
  product: {
    id: string;
    name: string;
    productId: string;
    image: string;
  };
  orderId: string;
  userId: string;
  onReviewSubmitted?: () => void;
}

const ReviewModal: React.FC<ReviewModalProps> = ({
  open,
  onClose,
  product,
  orderId,
  userId,
  onReviewSubmitted
}) => {
  const [rating, setRating] = useState<number | null>(4);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [createReview, { isLoading }] = useCreateReviewMutation();

  const handleSubmit = async () => {
    if (!rating || !comment.trim()) {
      setError('Please provide both rating and comment');
      return;
    }

    if (comment.trim().length < 10) {
      setError('Comment must be at least 10 characters long');
      return;
    }

    setError('');
    setSuccess('');

    try {
      await createReview({
        productId: product.id,
        userId,
        orderId,
        rating,
        comment: comment.trim()
      }).unwrap();

      setSuccess('Review submitted successfully!');
      onReviewSubmitted?.();
      
      // Close modal after a short delay to show success message
      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (err: any) {    
      setError(err?.data?.message || 'Failed to submit review. Please try again.');
    }
  };

  const handleClose = () => {
    setRating(5);
    setComment('');
    setError('');
    setSuccess('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Typography variant="h6">Write a Review</Typography>
      </DialogTitle>
      
      <DialogContent>
        <Box mb={3}>
          <Box display="flex" alignItems="center" mb={2}>
            <img
              src={product.image}
              alt={product.name}
              style={{ width: 70, height: 70, objectFit: 'cover', borderRadius: 8, marginRight: 16 }}
            />
            <Box>
              <Typography variant="subtitle1">{product.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                Product ID: {product.productId}
              </Typography>
            </Box>
          </Box>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <Box mb={3}>
          <Typography component="legend" variant="subtitle2" gutterBottom>
            Rating *
          </Typography>
          <Rating
            value={rating}
            onChange={(event, newValue) => {
              setRating(newValue);
            }}
            size="large"
          />
        </Box>

        <TextField
          fullWidth
          multiline
          rows={4}
          label="Your Review *"
          placeholder="Share your experience with this product..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          helperText={`${comment.length}/500 characters (minimum 10 characters)`}
          inputProps={{ maxLength: 500 }}
          error={comment.length > 0 && comment.length < 10}
        />
      </DialogContent>
      
      <DialogActions>
        <Button onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={isLoading || !rating || comment.trim().length < 10}
          startIcon={isLoading && <CircularProgress size={16} />}
        >
          {isLoading ? 'Submitting...' : 'Submit Review'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ReviewModal;
