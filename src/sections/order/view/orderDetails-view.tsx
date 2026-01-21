import type { Order } from 'src/types/order';

import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaArrowLeft, FaCalendarAlt } from 'react-icons/fa';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { getErrorMessage } from 'src/utils/error';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetOrderByIdQuery } from 'src/redux/order/orderApi';

import { convertAmountToDisplay } from 'src/utils/function';
import OrderSummary from '../orderSummary';
import ProductDetails from '../productDetails';
import DownloadPDFButton from '../downloadPDFButton';

export const OrderDetailsView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    data: orderResponse,
    isLoading,
    isError,
    error,
    refetch: refetchOrder,
  } = useGetOrderByIdQuery(id!, { refetchOnMountOrArgChange: true });

  if (isLoading) {
    return (
      <DashboardContent>
        <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
          <CircularProgress />
        </Box>
      </DashboardContent>
    );
  }

  if (isError) {
    return (
      <DashboardContent>
        <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
          <Alert severity="error">{getErrorMessage(error) || 'Error loading order details.'}</Alert>
        </Box>
      </DashboardContent>
    );
  }

  const order: Order | undefined = orderResponse?.data;

  if (!order) {
    return (
      <DashboardContent>
        <Box display="flex" justifyContent="center" alignItems="center" height="100vh">
          <Typography variant="h5" className="text-2xl font-bold mb-8">
            Order Not Found
          </Typography>
        </Box>
      </DashboardContent>
    );
  }
  const amount = convertAmountToDisplay(order?.amount ?? 0);


  return (
    <DashboardContent>
      <Box display="flex" alignItems="center" mb={5}>
        <Typography variant="h4" flexGrow={1}>
          Order Details <span className="text-sm font-normal ml-2">{order.orderId}</span>
        </Typography>
        <DownloadPDFButton order={order} />

        <Button
          variant="contained"
          color="inherit"
          onClick={() => navigate('/order')}
          startIcon={<FaArrowLeft />}
          className="ml-2"
        >
          Back
        </Button>
      </Box>

      <Box display="flex" alignItems="center" mb={3}>
        <Typography variant="body2" color="textSecondary" className="flex items-center">
          <FaCalendarAlt className="mr-1" />
          {new Date(order.createdAt).toLocaleDateString()}
          <span className="ml-3 bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
            {order.status.toUpperCase()}
          </span>
        </Typography>
      </Box>

      <Box className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Box className="lg:col-span-1">
          <OrderSummary order={order} refetchOrder={refetchOrder} />
        </Box>
        <Box className="lg:col-span-2">
          <ProductDetails
            products={order.cart}
            subtotal={amount}
            tax={order.tax || 0}
            shippingCharge={order.shippingCharge || 0}
            total={amount}
            currency={order.currency}
            orderStatus={order.status}
            orderId={order._id}
            userId={order.userId._id}
            refetchOrder={refetchOrder}
          />
        </Box>
      </Box>
    </DashboardContent>
  );
};
