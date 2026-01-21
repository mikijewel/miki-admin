
import type { Order } from 'src/types/order';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { useRouter } from 'src/routes/hooks';
import { DashboardContent } from 'src/layouts/dashboard';
import { useGetReturnOrdersQuery } from 'src/redux/order/orderApi';

import CustomTable from 'src/components/table';
import LoadingComponent from 'src/components/loader';
import { convertAmountToDisplay } from 'src/utils/function';

const columns = [
  { id: 'orderId', label: 'Order ID', originalText: true },
  { id: 'amount', label: 'Amount', format: (value: any, row: any) => convertAmountToDisplay(row?.amount) || '-' },
  { id: 'currency', label: 'Currency' },
  { id: 'status', label: 'Order Status' },
  {
    id: 'paymentInfo.method',
    label: 'Payment Method',
    format: (value: any, row: any) => row?.paymentInfo?.method || '-',
  },
  {
    id: 'paymentInfo.status',
    label: 'Payment Status',
    format: (value: any, row: any) => row?.paymentInfo?.status || '-',
  },
  { id: 'createdAt', label: 'Created At', isDate: true },
];

export function ReturnOrderView() {
  const {
    data,
    error,
    isLoading: loading,
  } = useGetReturnOrdersQuery(
    {},
    {
      refetchOnMountOrArgChange: true,
    }
  );
  const router = useRouter();

  const handleRowClick = (row: any) => {
    router.push(`/order/${row._id}`);
  };
  const returnOrders: Order[] = data || [];
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <LoadingComponent />
      </Box>
    );
  }

  if (error) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <Typography color="error">Error loading return orders. Please try again later.</Typography>
      </Box>
    );
  }


  return (
    <DashboardContent>
      <Box display="flex" alignItems="center" mb={5}>
        <Typography variant="h4" flexGrow={1}>
          Return Order List
        </Typography>
      </Box>

      <Card>
        <CustomTable data={returnOrders || []} columns={columns} defaultSortColumn="id" onRowClick={handleRowClick} />
      </Card>
    </DashboardContent>
  );
}
