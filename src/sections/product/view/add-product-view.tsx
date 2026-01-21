import { useNavigate } from 'react-router-dom';

import { DashboardContent } from 'src/layouts/dashboard';

import AddProduct from '../add/index';

export function AddProductView() {
  const navigate = useNavigate();

  const handleClose = () => {
    navigate('/products');
  };

  return (
    <DashboardContent>
      <AddProduct onClose={handleClose} />
    </DashboardContent>
  );
}
