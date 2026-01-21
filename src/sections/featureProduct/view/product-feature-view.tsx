import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { DashboardContent } from 'src/layouts/dashboard';
import {
  useGetAllFeatureProductsQuery,
  useDeleteFeatureProductMutation,
} from 'src/redux/featureProduct/featureProduct';

import CustomTable from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import DeleteConfirmation from 'src/components/confirmationDialog';

import AddProductFeature from '../add';

export function FeaturedProductsView() {
  const [modal, setModal] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [deleteProductFeature] = useDeleteFeatureProductMutation();
  const { data: featureProducts, refetch } = useGetAllFeatureProductsQuery(
    {},
    { refetchOnMountOrArgChange: true }
  );
  const handleModal = () => {
    setModal((prev) => !prev);
  };
  const handleConfirmation = () => {
    setOpen((prev) => !prev);
  };
  const handleEdit = (row: any) => {
    setSelectedProduct(row);
    handleModal();
  };
  const handleDelete = (row: any) => {
    setSelectedProduct(row);
    handleConfirmation();
  };
  const deleteProductFeatureItem = async () => {
    if (!selectedProduct?._id) return;
    await deleteProductFeature(selectedProduct?._id);
    refetch();
    handleConfirmation();
  };

  const columns = [
    // { id: 'title', label: 'Title' },
    // { id: 'description', label: 'Description' },
    { id: 'url', label: 'URL' },
    { id: 'image', label: 'Image', isAvatar: true },
    { id: 'createdAt', label: 'Created At', isDate: true },
  ];
  return (
    <>
      <DashboardContent>
        <Box display="flex" alignItems="center" mb={5}>
          <Typography variant="h4" flexGrow={1}>
            Featured Products
          </Typography>

          <Button
            variant="contained"
            color="inherit"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={handleModal}
            className="cursor-pointer"
          >
            New featured product
          </Button>
        </Box>
        <Card>
          <CustomTable
            data={featureProducts?.data || []}
            columns={columns}
            defaultSortColumn="id"
            showAction={Boolean(true)}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        </Card>
      </DashboardContent>
      {modal && (
        <AddProductFeature
          open={modal}
          onClose={handleModal}
          selectedItem={selectedProduct}
          refetch={refetch}
        />
      )}
      <DeleteConfirmation
        open={open}
        title={selectedProduct?.title}
        onClose={handleConfirmation}
        onConfirm={deleteProductFeatureItem}
      />
    </>
  );
}
