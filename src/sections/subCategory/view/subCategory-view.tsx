import { useFormik } from 'formik';
import React, { useState } from 'react';

import { Box, Card, Button, TextField, Typography } from '@mui/material';

import { DashboardContent } from 'src/layouts/dashboard';
import {
  useEditSubCategoryMutation,
  useGetAllSubCategoriesQuery,
  useCreateSubCategoryMutation,
  useDeleteSubCategoryMutation,
} from 'src/redux/subCategory/subCategoryApi';

import CustomTable from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import CustomSnackbar from 'src/components/snackbar';
import DeleteConfirmation from 'src/components/confirmationDialog';

interface SubCategoryFormValues {
  name: string;
}
interface SubCategoryFormErrors {
  name: string;
}

export function SubCategoryView() {
  const [createSubCategory] = useCreateSubCategoryMutation();
  const [editSubCategory] = useEditSubCategoryMutation();
  const [deleteSubCategory] = useDeleteSubCategoryMutation();
  const { data: subCategories, refetch } = useGetAllSubCategoriesQuery(
    {},
    { refetchOnMountOrArgChange: true }
  );
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setSelectedItem(null);
  };

  const handleOpenDeleteDialog = (row: any) => {
    setSelectedItem(row);
    handleOpen();
  };

  const handleSnackbarClose = () => setSnackbar((prev) => ({ ...prev, open: false }));

  const formik = useFormik<SubCategoryFormValues>({
    initialValues: { name: '' },
    validate: (values) => {
      const errors: Partial<SubCategoryFormErrors> = {};
      if (!values.name) errors.name = 'Name is required';
      return errors;
    },
    onSubmit: async (values) => {
      try {
        const response = selectedItem?._id
          ? await editSubCategory({ id: selectedItem._id, data: values }).unwrap()
          : await createSubCategory(values).unwrap();
        setSnackbar({ open: true, message: response?.message, severity: 'success' });
        formik.resetForm();
        refetch?.();
        setSelectedItem(null);
      } catch (err) {
        setSnackbar({ open: true, message: 'An error occurred', severity: 'error' });
      }
    },
  });

  const handleDelete = async () => {
    if (!selectedItem?._id) return;
    try {
      await deleteSubCategory(selectedItem._id).unwrap();
      setSnackbar({ open: true, message: 'Sub-category deleted', severity: 'success' });
      refetch?.();
      setSelectedItem(null);
      formik.resetForm();
      handleClose();
    } catch (err) {
      setSnackbar({ open: true, message: 'An error occurred', severity: 'error' });
    }
  };

  const columns = [
    { id: 'name', label: 'Name', originalText: true },
    { id: 'createdAt', label: 'Created At', isDate: true },
  ];

  const handleEdit = (item: any) => {
    setSelectedItem(item);
    
    formik.setValues({
      name: item.name
    });
  };

  const handleCancel = () => {
    formik.resetForm();
    setSelectedItem(null);
  };

  return (
    <DashboardContent>
      <Card className="mb-4 p-4">
        <Box display="flex" alignItems="center" mb={5}>
          <Typography variant="h6" flexGrow={1}>
            Sub Category Form
          </Typography>
        </Box>
        <div className="flex justify-center items-center gap-5">
          <div className="w-full grid grid-cols-2 gap-5 items-center">
            <TextField
              fullWidth
              label="Sub Category Name"
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              error={!!formik.errors.name}
              helperText={formik.errors.name}
            />
            <div className="flex gap-5">
              <Button
                variant="contained"
                color="inherit"
                startIcon={<Iconify icon="mingcute:add-line" />}
                onClick={() => formik.handleSubmit()}
              >
                {selectedItem?._id ? 'Update' : 'Create'}
              </Button>
              {formik.values.name && (
                <Button variant="outlined" color="inherit" onClick={handleCancel}>
                  Cancel
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Box display="flex" alignItems="center" mb={5}>
        <Typography variant="h4" flexGrow={1}>
          Sub Category List
        </Typography>
      </Box>

      <Card>
        <CustomTable
          data={subCategories?.data || []}
          columns={columns}
          defaultSortColumn="id"
          showAction
          onDelete={handleOpenDeleteDialog}
          onEdit={handleEdit}
        />
      </Card>

      <CustomSnackbar
        open={snackbar.open}
        onClose={handleSnackbarClose}
        message={snackbar.message}
        severity={snackbar.severity}
      />
      {open && (
        <DeleteConfirmation
          open={open}
          title={selectedItem?.name}
          onClose={handleClose}
          onConfirm={handleDelete}
        />
      )}
    </DashboardContent>
  );
}
