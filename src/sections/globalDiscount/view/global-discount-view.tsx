import { useFormik } from 'formik';
import React, { useState } from 'react';

import {
  Box,
  Card,
  Grid,
  Button,
  Select,
  MenuItem,
  TextField,
  InputLabel,
  Typography,
  FormControl,
  FormHelperText,
} from '@mui/material';

import { DashboardContent } from 'src/layouts/dashboard';
import {
  useCreateGlobalDiscountMutation,
  useEditGlobalDiscountMutation,
  useDeleteGlobalDiscountMutation,
  useGetAllGlobalDiscountsQuery,
} from 'src/redux/globalDiscount/globalDiscountApi';

import CustomTable from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import CustomSnackbar from 'src/components/snackbar';
import DeleteConfirmation from 'src/components/confirmationDialog';

interface GlobalDiscountFormValues {
  name: string;
  type: string;
  value: number;
  activeFrom: string;
  activeTo: string;
  status: number;
}

interface GlobalDiscountFormErrors {
  name?: string;
  type?: string;
  value?: string;
  activeFrom?: string;
  activeTo?: string;
}

export function GlobalDiscountView() {
  const [createGlobalDiscount] = useCreateGlobalDiscountMutation();
  const [editGlobalDiscount] = useEditGlobalDiscountMutation();
  const [deleteGlobalDiscount] = useDeleteGlobalDiscountMutation();
  const { data: globalDiscounts, refetch } = useGetAllGlobalDiscountsQuery(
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

  // Format date for datetime-local input
  const formatDateForInput = (date: string | Date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().slice(0, 16);
  };

  const formik = useFormik<GlobalDiscountFormValues>({
    initialValues: {
      name: '',
      type: 'percentage',
      value: 0,
      activeFrom: formatDateForInput(new Date()),
      activeTo: '',
      status: 1,
    },
    validate: (values) => {
      const errors: Partial<GlobalDiscountFormErrors> = {};
      if (!values.name) errors.name = 'Name is required';
      if (!values.type) errors.type = 'Type is required';
      if (values.value === undefined || values.value < 0) errors.value = 'Value must be positive';
      if (values.type === 'percentage' && values.value > 100) {
        errors.value = 'Percentage cannot exceed 100';
      }
      if (!values.activeFrom) errors.activeFrom = 'Active from date is required';
      if (!values.activeTo) errors.activeTo = 'Active to date is required';
      if (values.activeFrom && values.activeTo && new Date(values.activeFrom) >= new Date(values.activeTo)) {
        errors.activeTo = 'Active to must be after active from';
      }
      return errors;
    },
    onSubmit: async (values) => {
      try {
        const submitData = {
          ...values,
          name: values.name.trim(),
          value: Number(values.value),
        };

        const response = selectedItem?._id
          ? await editGlobalDiscount({ id: selectedItem._id, data: submitData }).unwrap()
          : await createGlobalDiscount(submitData).unwrap();
        setSnackbar({ open: true, message: response?.message, severity: 'success' });
        formik.resetForm();
        refetch?.();
        setSelectedItem(null);
      } catch (err: any) {
        setSnackbar({
          open: true,
          message: err?.data?.message || 'An error occurred',
          severity: 'error',
        });
      }
    },
  });

  const handleDelete = async () => {
    if (!selectedItem?._id) return;
    try {
      await deleteGlobalDiscount(selectedItem._id).unwrap();
      setSnackbar({ open: true, message: 'Global discount deleted', severity: 'success' });
      refetch?.();
      setSelectedItem(null);
      formik.resetForm();
      handleClose();
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err?.data?.message || 'An error occurred',
        severity: 'error',
      });
    }
  };

  const columns = [
    { id: 'name', label: 'Name', originalText: true },
    { id: 'type', label: 'Type', originalText: true },
    {
      id: 'value',
      label: 'Value',
      originalText: true,
      render: (row: any) =>
        row.type === 'percentage' ? `${row.value}%` : `${row.value}`,
    },
    { id: 'activeFrom', label: 'Active From', isDate: true },
    { id: 'activeTo', label: 'Active To', isDate: true },
    {
      id: 'status',
      label: 'Status',
      originalText: true,
      render: (row: any) => (row.status === 1 ? 'Active' : 'Inactive'),
    },
    {
      id: 'currentlyActive',
      label: 'Currently Active',
      originalText: true,
      render: (row: any) => {
        const now = new Date();
        const isActive =
          row.status === 1 &&
          new Date(row.activeFrom) <= now &&
          new Date(row.activeTo) >= now;
        return isActive ? 'Yes' : 'No';
      },
    },
  ];

  const handleEdit = (item: any) => {
    setSelectedItem(item);
    formik.setValues({
      name: item.name || '',
      type: item.type || 'percentage',
      value: item.value || 0,
      activeFrom: formatDateForInput(item.activeFrom),
      activeTo: formatDateForInput(item.activeTo),
      status: item.status !== undefined ? item.status : 1,
    });
  };

  const handleCancel = () => {
    formik.resetForm();
    setSelectedItem(null);
  };

  return (
    <DashboardContent>
      <Card className="mb-4 p-4">
        <Box display="flex" alignItems="center" mb={3}>
          <Typography variant="h6" flexGrow={1}>
            {selectedItem?._id ? 'Edit Global Discount' : 'Create Global Discount'}
          </Typography>
        </Box>
        <Box component="form" onSubmit={formik.handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Name"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                error={!!formik.errors.name}
                helperText={formik.errors.name || 'Descriptive name for this discount'}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth error={!!formik.errors.type}>
                <InputLabel>Type</InputLabel>
                <Select
                  name="type"
                  value={formik.values.type}
                  onChange={formik.handleChange}
                  label="Type"
                >
                  <MenuItem value="percentage">Percentage</MenuItem>
                  {/* <MenuItem value="fixed">Fixed Amount</MenuItem> */}
                  {/* Fixed amount disabled - multi-currency issues */}
                </Select>
                {formik.errors.type && (
                  <FormHelperText>{formik.errors.type}</FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                type="number"
                label={formik.values.type === 'percentage' ? 'Value (%)' : 'Value (Amount)'}
                name="value"
                value={formik.values.value}
                onChange={formik.handleChange}
                error={!!formik.errors.value}
                helperText={formik.errors.value}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                type="datetime-local"
                label="Active From"
                name="activeFrom"
                value={formik.values.activeFrom}
                onChange={formik.handleChange}
                error={!!formik.errors.activeFrom}
                helperText={formik.errors.activeFrom}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                type="datetime-local"
                label="Active To"
                name="activeTo"
                value={formik.values.activeTo}
                onChange={formik.handleChange}
                error={!!formik.errors.activeTo}
                helperText={formik.errors.activeTo}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  name="status"
                  value={formik.values.status}
                  onChange={formik.handleChange}
                  label="Status"
                >
                  <MenuItem value={1}>Active</MenuItem>
                  <MenuItem value={0}>Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <div className="flex gap-3">
                <Button
                  type="submit"
                  variant="contained"
                  color="inherit"
                  startIcon={<Iconify icon="mingcute:add-line" />}
                >
                  {selectedItem?._id ? 'Update' : 'Create'}
                </Button>
                {selectedItem?._id && (
                  <Button variant="outlined" color="inherit" onClick={handleCancel}>
                    Cancel
                  </Button>
                )}
              </div>
            </Grid>
          </Grid>
        </Box>
      </Card>

      <Box display="flex" alignItems="center" mb={3}>
        <Typography variant="h4" flexGrow={1}>
          Global Discounts List
        </Typography>
      </Box>

      <Card>
        <CustomTable
          data={globalDiscounts?.data || []}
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
