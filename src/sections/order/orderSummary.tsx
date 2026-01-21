import type { Order } from 'src/types/order';

import React, { useState } from 'react';
import {
  FaUser,
  FaPhone,
  FaEnvelope,
  FaCreditCard,
  FaInfoCircle,
  FaShippingFast,
  FaMapMarkerAlt,
} from 'react-icons/fa';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import { LoadingButton } from '@mui/lab';
import Typography from '@mui/material/Typography';
import { Select, MenuItem, TextField } from '@mui/material';

import { getErrorMessage } from 'src/utils/error';
import { formatAddress, snakeCaseToWords } from 'src/utils/function';

import { ORDER_STATUS, ORDER_STATUS_LABELS } from 'src/constant';
import { useUpdateOrderStatusMutation } from 'src/redux/order/orderApi';

import CustomSnackbar from 'src/components/snackbar';

interface OrderSummaryProps {
  order: Order;
  refetchOrder: () => void;
}

const OrderSummary: React.FC<OrderSummaryProps> = ({ order, refetchOrder }) => {
  const [updateOrderStatus] = useUpdateOrderStatusMutation();
  const [status, setStatus] = useState(order.status);
  const [isUpdating, setIsUpdating] = useState(false);
  const [shipmentId, setShipmentId] = useState(order.shipmentId || '');
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });
  const handleSnackbarClose = () => setSnackbar((prev) => ({ ...prev, open: false }));

  const handleStatusChange = (event: any) => {
    setStatus(event.target.value);
  };

  const handleShipmentIdChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setShipmentId(event.target.value);
  };

  const handleUpdateStatus = async () => {
    try {
      setIsUpdating(true);

      // Validation: require shipment ID when status is shipped
      if (status === ORDER_STATUS.SHIPPED && !shipmentId.trim()) {
        setSnackbar({
          open: true,
          message: 'Shipment ID is required when status is set to shipped',
          severity: 'error'
        });
        return;
      }

      const response = await updateOrderStatus({
        id: order._id,
        status,
        shipmentId: status === ORDER_STATUS.SHIPPED ? shipmentId : undefined
      }).unwrap();
      setSnackbar({ open: true, message: response?.message, severity: 'success' });
    } catch (err) {
      setSnackbar({ open: true, message: getErrorMessage(err), severity: 'error' });
    } finally {
      setIsUpdating(false);
      refetchOrder();
    }
  };

  return (
    <>
      <Card className="bg-white rounded-lg shadow-lg p-6">
        <Typography variant="h6" className="mb-6">
          Order Summary
        </Typography>
        <Box className="space-y-4">
          <Box className="flex items-center">
            <FaCreditCard className="text-gray-600 mr-3" />
            <Box>
              <Typography variant="body2" color="textSecondary">
                Payment Method
              </Typography>
              <Typography variant="body1">
                {snakeCaseToWords(order.paymentInfo.method)}
                <span className="ml-2 text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
                  {order.paymentInfo.status}
                </span>
              </Typography>
              {order.paymentInfo.razorpayPaymentId && (
                <Typography variant="caption" color="textSecondary">
                  Payment ID: {order.paymentInfo.razorpayPaymentId}
                </Typography>
              )}
            </Box>
          </Box>
          <Box className="flex items-center">
            <FaShippingFast className="text-gray-600 mr-3" />
            <Box>
              <Typography variant="body2" color="textSecondary">
                Order ID
              </Typography>
              <Typography variant="body1">{order.orderId}</Typography>
            </Box>
          </Box>
          {order.shipmentId && (
            <Box className="flex items-center">
              <FaShippingFast className="text-gray-600 mr-3" />
              <Box>
                <Typography variant="body2" color="textSecondary">
                  Shipment ID
                </Typography>
                <Typography variant="body1">{order.shipmentId}</Typography>
              </Box>
            </Box>
          )}
          <Box className="flex items-center">
            <FaInfoCircle className="text-gray-600 mr-3" />
            <Box className="w-full">
              <Typography variant="body2" color="textSecondary">
                Order Status
              </Typography>
              <Select
                fullWidth
                value={status}
                onChange={handleStatusChange}
                className="mt-2"
                sx={{
                  '& .MuiSelect-select': {
                    padding: '10px',
                  },
                }}
              >
                {Object.entries(ORDER_STATUS).map(([key, value]) => (
                  <MenuItem key={key} value={value}>
                    {ORDER_STATUS_LABELS[value]}
                  </MenuItem>
                ))}
              </Select>
              {status === ORDER_STATUS.SHIPPED && (
                <Box className="mt-4">
                  <Typography variant="subtitle2" className="mb-2 font-medium text-gray-700">
                    Shipment ID *
                  </Typography>
                  <TextField
                    fullWidth
                    variant="outlined"
                    label="Enter Shipment/Tracking ID"
                    value={shipmentId}
                    onChange={handleShipmentIdChange}
                    placeholder="e.g., TRK123456789, SP987654321"
                    required
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': {
                          borderColor: '#d1d5db',
                          borderWidth: '1px',
                        },
                        '&:hover fieldset': {
                          borderColor: '#9ca3af',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: '#3b82f6',
                          borderWidth: '2px',
                        },
                      },
                      '& .MuiInputLabel-root': {
                        color: '#6b7280',
                        '&.Mui-focused': {
                          color: '#3b82f6',
                        },
                      },
                      '& .MuiOutlinedInput-input': {
                        padding: '12px 14px',
                        fontSize: '14px',
                        fontWeight: '400',
                      },
                    }}
                  />
                </Box>
              )}
              <LoadingButton
                variant="contained"
                color="inherit"
                disabled={isUpdating}
                onClick={handleUpdateStatus}
                loading={isUpdating}
                loadingIndicator={isUpdating ? 'Updating...' : 'Creating...'}
                className="cursor-pointer"
                sx={{ mt: 2 }}
              >
                {isUpdating ? 'Updating...' : 'Update Status'}
              </LoadingButton>
            </Box>
          </Box>
          <Box className="border-t pt-4">
            <Typography variant="subtitle1" className="mb-4">
              Customer Details
            </Typography>
            <Box className="space-y-3">
              <Box className="flex items-center">
                <FaUser className="text-gray-600 mr-3" />
                <Typography>{`${order.userId.firstName} ${order.userId.lastName}`}</Typography>
              </Box>
              <Box className="flex items-center">
                <FaEnvelope className="text-gray-600 mr-3" />
                <Typography>{order.userId.email}</Typography>
              </Box>
              <Box className="flex items-center">
                <FaPhone className="text-gray-600 mr-3" />
                <Typography>{order?.shippingAddress?.mobile}</Typography>
              </Box>
            </Box>
          </Box>
          <Box className="border-t pt-4">
            <Box className="mb-4">
              <Box className="flex items-start">
                <FaMapMarkerAlt className="text-gray-600 mr-3 mt-1" />
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Shipping Address
                  </Typography>
                  <Typography variant="body1">{formatAddress(order.shippingAddress)}</Typography>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </Card>
      <CustomSnackbar
        open={snackbar.open}
        onClose={handleSnackbarClose}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </>
  );
};
export default OrderSummary;
