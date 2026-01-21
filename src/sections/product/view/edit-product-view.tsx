import { useParams, useNavigate } from 'react-router-dom';
import { Box } from '@mui/material';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetProductQuery } from 'src/redux/products/productsApi';
import LoadingComponent from 'src/components/loader';

import AddProduct from '../add/index';

export function EditProductView() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data: product, isLoading } = useGetProductQuery(id, { refetchOnMountOrArgChange: true });

  const handleClose = () => {
    navigate('/products');
  };

  if (isLoading) {
    return (
      <DashboardContent>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <LoadingComponent />
        </Box>
      </DashboardContent>
    );
  }

  if (!product?.data) {
    return null;
  }

  return (
    <DashboardContent>
      <AddProduct selectedItem={product?.data} onClose={handleClose} />
    </DashboardContent>
  );
}
