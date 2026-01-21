import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';

import { useRouter } from 'src/routes/hooks';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetAllOrdersQuery } from 'src/redux/order/orderApi';

import CustomTable from 'src/components/table';
import LoadingComponent from 'src/components/loader';
import { format } from 'path';
import { convertAmountToDisplay } from 'src/utils/function';

const columns = [
  { id: 'orderId', label: 'Order ID', originalText: true },
  { id: 'amount', label: 'Amount', format: (value: any, row: any) => convertAmountToDisplay(row?.amount) || '-' },
  { id: 'currency', label: 'Currency' },
  { id: 'status', label: 'Order Status' },
  {
    id: 'shipmentId',
    label: 'Shipment ID',
    format: (value: any, row: any) => row?.shipmentId || '-',
  },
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

export function OrderView() {
  const router = useRouter();
  const { data: orders, isLoading } = useGetAllOrdersQuery({}, { refetchOnMountOrArgChange: true });

  const handleRowClick = (row: any) => {
    router.push(`/order/${row._id}`);
  };

  if (isLoading) return  <LoadingComponent />
  
  return (
    <DashboardContent>
      <Box display="flex" alignItems="center" mb={5}>
        <Typography variant="h4" flexGrow={1}>
          Order View
        </Typography>
      </Box>

      <Card>
        <CustomTable
          data={orders || []}
          columns={columns}
          defaultSortColumn="id"
          onRowClick={handleRowClick}
        />
      </Card>
    </DashboardContent>
  );
}
