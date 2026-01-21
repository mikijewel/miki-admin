import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import Box from '@mui/material/Box';
import { Card, Button } from '@mui/material';
import Typography from '@mui/material/Typography';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetAllProductsQuery, useDeleteProductMutation } from 'src/redux/products/productsApi';

import CustomTable from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import GoldPriceComponent from 'src/components/goldPrice';
import DeleteConfirmation from 'src/components/confirmationDialog';

const columns = [
  { id: 'productId', label: 'Product ID', originalText: true },
  { id: 'name', label: 'Name' },
  { id: 'category', label: 'Category' },
  { id: 'subCategory', label: 'Sub Category', format: (value: any) => value?.name || value || '-' },
  { id: 'colors', label: 'Colors' },
  {
    id: 'sizes',
    label: 'Sizes',
    format: (value: any, row: any) =>
      row?.sizes?.map(({ size }: { size: string }) => size)?.join(', ') || '-',
  },
  {
    id: 'stock',
    label: 'Stock',
  }, 
  {
    id: 'sold',
    label: 'Sold',
  },
  {
    id: 'ratings',
    label: 'Ratings',
  },
  {
    id: 'reviews',
    label: 'Reviews',
    format: (value: any, row: any) => row?.reviews?.length || 0,
  },
  { id: 'status', label: 'Status' },
  { id: 'createdAt', label: 'Created At', isDate: true },
];

export function ProductsView() {
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  // const [openAddProduct, setOpenAddProduct] = useState(false);
  const [open, setOpen] = useState<boolean>(false);
  const [deleteProduct] = useDeleteProductMutation();
  const { data: products, refetch } = useGetAllProductsQuery(
    {},
    { refetchOnMountOrArgChange: true }
  );

  const handleAdd = () => {
    navigate('/products/add');
  };

  const handleEdit = (row: any) => {
    navigate(`/products/edit/${row._id}`);
  };
  const handleView = (row: any) => {
    navigate(`/products/view/${row._id}`);
  };

  const handleConfirmation = () => {
    setOpen((prev) => !prev);
  };

  const handleDelete = (row: any) => {
    setSelectedProduct(row);
    handleConfirmation();
  };
  const deleteProductItem = async () => {
    if (!selectedProduct?._id) return;
    await deleteProduct(selectedProduct?._id);
    refetch();
    handleConfirmation();
  };
  return (
    <DashboardContent>
      <Card className="mb-5">
        <GoldPriceComponent />
      </Card>
      <Box display="flex" alignItems="center" mb={5}>
        <Typography variant="h4" flexGrow={1}>
          Products
        </Typography>

        <Button
          variant="contained"
          color="inherit"
          startIcon={<Iconify icon="mingcute:add-line" />}
          // onClick={handleOpenAddProduct}
          onClick={handleAdd}
        >
          New product
        </Button>
      </Box>

      <Card>
        <CustomTable
          data={products?.data || []}
          columns={columns}
          defaultSortColumn="id"
          showAction={Boolean(true)}
          onDelete={handleDelete}
          onEdit={handleEdit}
          onView={handleView}
        />
      </Card>

      {/* {openAddProduct && (
        <AddProduct
          open={openAddProduct}
          onClose={handleCloseAddProduct}
          selectedItem={selectedProduct}
          refetch={refetch}
        />
      )} */}
      {open && (
        <DeleteConfirmation
          open={open}
          title={selectedProduct?.name}
          onClose={handleConfirmation}
          onConfirm={deleteProductItem}
        />
      )}
    </DashboardContent>
  );
}
