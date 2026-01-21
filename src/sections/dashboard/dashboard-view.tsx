import type { Order } from 'src/types/order';

import React from 'react';
import { FaUsers, FaChartLine, FaDollarSign, FaShoppingCart } from 'react-icons/fa';

import { Box, Grid, List, Paper, Stack, Divider, ListItem, Typography } from '@mui/material';

import { snakeCaseToWords, formatCurrencyAmount, convertAmountToDisplay } from 'src/utils/function';

import { useGetAnalyticsQuery } from 'src/redux/products/productsApi';

import CustomTable from 'src/components/table';
import LoadingComponent from 'src/components/loader';

// Types
interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  isVerified: boolean;
  role: string;
  address: any[];
}

interface DashboardStats {
  totalUsers: number;
  totalOrders: number;
  salesByCurrency: {
    [key: string]: {
      totalSales: number;
      totalOrders: number;
    };
  };
  mostActiveUsers: Array<{
    _id: string;
    orderCount: number;
    totalSpent: number;
    userDetails: User;
  }>;
  mostSellingProducts: Array<{
    _id: string;
    totalQuantity: number;
    totalRevenue: number;
    image: string | null;
  }>;
  recentOrders: Order[];
}

interface ProductTableData {
  id: string;
  name: string;
  quantity: number;
  revenue: number;
}
const activeUserColumns = [
  { id: 'name' as const, label: 'Name', minWidth: 170 },
  { id: 'email' as const, label: 'Email', minWidth: 170 },
  { id: 'orderCount' as const, label: 'Order Count', minWidth: 100 },
];
const productColumns = [
  { id: 'name' as const, label: 'Product Name', minWidth: 170 },
  { id: 'quantity' as const, label: 'Total Quantity Sold', minWidth: 130 },
  { id: 'revenue' as const, label: 'Total Revenue', minWidth: 130 },
];

const OrderDetails: React.FC<{ order: Order }> = ({ order }) => (
  <Box sx={{ width: '100%' }}>
    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
      <Typography variant="subtitle1" fontWeight="bold">
        Order #{order._id.slice(-6)}
      </Typography>
    </Box>

    <Stack spacing={1}>
      <Box display="flex" justifyContent="space-between">
        <Typography variant="body2" color="text.secondary">
          Customer
        </Typography>
        <Typography variant="body2">{order.userId.firstName}</Typography>
      </Box>

      <Box display="flex" justifyContent="space-between">
        <Typography variant="body2" color="text.secondary">
          Date
        </Typography>
        <Typography variant="body2">{new Date(order.createdAt).toLocaleString()}</Typography>
      </Box>

      <Box display="flex" justifyContent="space-between">
        <Typography variant="body2" color="text.secondary">
          Items
        </Typography>
        <Typography variant="body2">
          {order.cart.map((item) => `${item.quantity}x ${item.name}`).join(', ')}
        </Typography>
      </Box>

      <Box display="flex" justifyContent="space-between">
        <Typography variant="body2" color="text.secondary">
          Payment
        </Typography>
        <Typography variant="body2">{snakeCaseToWords(order.paymentInfo.method)}</Typography>
      </Box>

      <Box display="flex" justifyContent="space-between">
        <Typography variant="subtitle2" color="primary">
          Total Amount
        </Typography>
        <Typography variant="subtitle2" color="primary">
          {formatCurrencyAmount(order.currency || 'USD', convertAmountToDisplay(order.amount))}
        </Typography>
      </Box>
    </Stack>
  </Box>
);

const Dashboard = () => {
  const { data: analyticsData, isLoading } = useGetAnalyticsQuery(
    {},
    { refetchOnMountOrArgChange: true }
  );
  const stats: DashboardStats | null = analyticsData?.data || null;

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <LoadingComponent />
      </Box>
    );
  }

  if (!stats) {
    return <Typography color="error">No dashboard data</Typography>;
  }
  const activeUsersTableData =
    stats?.mostActiveUsers?.map((user) => ({
      id: user._id,
      name: `${user.userDetails.firstName} ${user.userDetails.lastName}`,
      email: user.userDetails.email,
      orderCount: user.orderCount,
    })) || [];

  const productTableData: ProductTableData[] =
    stats?.mostSellingProducts?.map((product) => ({
      id: product._id,
      name: product._id,
      quantity: product.totalQuantity,
      revenue: product.totalRevenue || 0,
    })) || [];
  return (
    <Box minHeight="100%">
      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="subtitle2" color="textSecondary">
                Total Users
              </Typography>
              <FaUsers />
            </Box>
            <Typography variant="h4">{stats.totalUsers}</Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="subtitle2" color="textSecondary">
                Total Orders
              </Typography>
              <FaShoppingCart />
            </Box>
            <Typography variant="h4">{stats.totalOrders}</Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="subtitle2" color="textSecondary">
                Total Sales
              </Typography>
              <FaDollarSign />
            </Box>
            <Typography variant="h6">
              {stats.salesByCurrency?.USD &&
                formatCurrencyAmount('USD', stats.salesByCurrency.USD.totalSales)}
            </Typography>
            <Typography variant="h6">
              {stats.salesByCurrency?.INR &&
                formatCurrencyAmount('INR', stats.salesByCurrency.INR.totalSales)}
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Paper sx={{ p: 2 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="subtitle2" color="textSecondary">
                Avg. Order Value
              </Typography>
              <FaChartLine />
            </Box>
            {Object.entries(stats.salesByCurrency || {}).map(([currency, data]) => (
              <Typography key={currency} variant="body1">
                {currency}: {formatCurrencyAmount(currency, data.totalSales / data.totalOrders)}
              </Typography>
            ))}
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Paper sx={{ p: 2, mb: 4 }}>
            <Typography variant="h6" gutterBottom>
              Most Active Users
            </Typography>
            <CustomTable
              data={activeUsersTableData}
              columns={activeUserColumns}
              defaultSortColumn="orderCount"
              showSearch={false}
            />
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Most Selling Products
            </Typography>
            <CustomTable
              data={productTableData}
              columns={productColumns}
              defaultSortColumn="quantity"
              showSearch={false}
            />
          </Paper>
        </Grid>

        <Grid item xs={12} md={5}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Recent Orders
            </Typography>
            <List>
              {stats?.recentOrders?.map((order, index) => (
                <React.Fragment key={order._id}>
                  <ListItem sx={{ display: 'block', py: 2 }}>
                    <OrderDetails order={order} />
                  </ListItem>
                  {index < stats.recentOrders.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
