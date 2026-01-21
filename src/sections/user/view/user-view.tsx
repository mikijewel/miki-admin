import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import { Button } from '@mui/material';
import Typography from '@mui/material/Typography';

import { DashboardContent } from 'src/layouts/dashboard';
import { useGetAllUsersQuery, useDeleteUserMutation, useUpdateUserStatusMutation } from 'src/redux/user/userApi';

import CustomTable from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import DeleteConfirmation from 'src/components/confirmationDialog';

import AddUser from '../add';
// ----------------------------------------------------------------------

const columns = [
  { id: 'firstName', label: 'First Name' },
  { id: 'lastName', label: 'Last Name' },
  { id: 'email', label: 'Email' },
  { id: 'role', label: 'Role' },
  { id: 'isVerified', label: 'User verified' },
  { id: 'status', 
    label: 'Status', 
    isStatus: true}
];
export function UserView() {
  const [open, setOpen] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const { data: users, refetch } = useGetAllUsersQuery({}, { refetchOnMountOrArgChange: true });
  const [updateUserStatus] = useUpdateUserStatusMutation();
  const [deleteUser] = useDeleteUserMutation();
  const [openAddUser, setOpenAddUser] = useState<boolean>(false);

  const handleConfirmation = () => {
    setOpen((prev) => !prev);
  };
  const handleDelete = async (data: any) => {
    setSelectedUser(data);
    handleConfirmation();
  };
  const deleteUserItem = async () => {
    if (!selectedUser?._id) return;
    await deleteUser(selectedUser?._id);
    refetch();
    handleConfirmation();
  };

  const handleStatusChange = async (value: boolean,user:any) => {  
    try {
      await updateUserStatus({ 
        userId: user._id, 
        status: value ? 1 : 0 
      });
      refetch();
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
  };
  const handleOpenAddUser = () => {
    setOpenAddUser(true);
  };
  const handleCloseAddUser = () => {
    setOpenAddUser(false);
  };

  return (
    <>
      <DashboardContent>
        <Box display="flex" alignItems="center" mb={5}>
          <Typography variant="h4" flexGrow={1}>
            Users
          </Typography>
          <Button
          variant="contained"
          color="inherit"
          startIcon={<Iconify icon="mingcute:add-line" />}
          onClick={handleOpenAddUser}
        >
          New user
        </Button>
        </Box>

        <Card>
          <CustomTable
            data={users?.data || []}
            columns={columns}
            defaultSortColumn="id"
            showAction={Boolean(true)}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
          />
        </Card>
      </DashboardContent>
      <DeleteConfirmation
        open={open}
        title={selectedUser?.firstName}
        onClose={handleConfirmation}
        onConfirm={deleteUserItem}
      />
      {openAddUser && (
        <AddUser
          open={openAddUser}
          onClose={handleCloseAddUser}
          selectedItem={selectedUser}
          refetch={refetch}
        />
      )}
    </>
  );
}
