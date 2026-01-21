import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { DashboardContent } from 'src/layouts/dashboard';
import {
  useGetAllHomeBannersQuery,
  useDeleteHomeBannerMutation,
} from 'src/redux/homeBanner/homeBannerApi';

import CustomTable from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import DeleteConfirmation from 'src/components/confirmationDialog';

import AddHomeBanner from '../add';

export function HomeBannerView() {
  const [modal, setModal] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);
  const [selectedBanner, setSelectedBanner] = useState<any>(null);
  const [deleteHomeBanner] = useDeleteHomeBannerMutation();
  const { data: homeBanners, refetch } = useGetAllHomeBannersQuery(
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
    setSelectedBanner(row);
    handleModal();
  };

  const handleDelete = (row: any) => {
    setSelectedBanner(row);
    handleConfirmation();
  };

  const handleAddNew = () => {
    setSelectedBanner(null);
    handleModal();
  };

  const deleteBannerItem = async () => {
    if (!selectedBanner?._id) return;
    await deleteHomeBanner(selectedBanner?._id);
    refetch();
    handleConfirmation();
  };

  const columns = [
    { id: 'title', label: 'Title' },
    { id: 'description', label: 'Description' },
    { id: 'url', label: 'URL' },
    {
      id: 'desktopImage',
      label: 'Desktop Image',
      isAvatar: true
    },
    {
      id: 'mobileImage',
      label: 'Mobile Image',
      isAvatar: true
    },
    { id: 'createdAt', label: 'Created At', isDate: true },
  ];

  return (
    <>
      <DashboardContent>
        <Box display="flex" alignItems="center" mb={5}>
          <Typography variant="h4" flexGrow={1}>
            Home Banner
          </Typography>

          <Button
            variant="contained"
            color="inherit"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={handleAddNew}
            className="cursor-pointer"
          >
            New banner
          </Button>
        </Box>
        <Card>
          <CustomTable
            data={homeBanners?.data || []}
            columns={columns}
            defaultSortColumn="id"
            showAction={Boolean(true)}
            onDelete={handleDelete}
            onEdit={handleEdit}
          />
        </Card>
      </DashboardContent>
      {modal && (
        <AddHomeBanner
          open={modal}
          onClose={handleModal}
          selectedItem={selectedBanner}
          refetch={refetch}
        />
      )}
      <DeleteConfirmation
        open={open}
        title={selectedBanner?.title}
        onClose={handleConfirmation}
        onConfirm={deleteBannerItem}
      />
    </>
  );
}