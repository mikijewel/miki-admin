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
  useCreateDiscountCodeMutation,
  useEditDiscountCodeMutation,
  useDeleteDiscountCodeMutation,
  useGetAllDiscountCodesQuery,
} from 'src/redux/discountCode/discountCodeApi';

import CustomTable from 'src/components/table';
import { Iconify } from 'src/components/iconify';
import CustomSnackbar from 'src/components/snackbar';
import DeleteConfirmation from 'src/components/confirmationDialog';

interface DiscountCodeFormValues {
  code: string;
  type: string;
  value: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  validFrom: string;
  validUntil: string;
  totalUsageLimit: number | null;
  perUserLimit: number;
  status: number;
}

interface DiscountCodeFormErrors {
  code?: string;
  type?: string;
  value?: string;
  minOrderAmount?: string;
  maxDiscount?: string;
  validFrom?: string;
  validUntil?: string;
  totalUsageLimit?: string;
  perUserLimit?: string;
}

export function DiscountCodeView() {
  const [createDiscountCode] = useCreateDiscountCodeMutation();
  const [editDiscountCode] = useEditDiscountCodeMutation();
  const [deleteDiscountCode] = useDeleteDiscountCodeMutation();
  const { data: discountCodes, refetch } = useGetAllDiscountCodesQuery(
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

  const formik = useFormik<DiscountCodeFormValues>({
    initialValues: {
      code: '',
      type: 'percentage',
      value: 0,
      minOrderAmount: 0,
      maxDiscount: null,
      validFrom: formatDateForInput(new Date()),
      validUntil: '',
      totalUsageLimit: null,
      perUserLimit: 1,
      status: 1,
    },
    validate: (values) => {
      const errors: Partial<DiscountCodeFormErrors> = {};
      if (!values.code) errors.code = 'Code is required';
      if (!values.type) errors.type = 'Type is required';
      if (values.value === undefined || values.value < 0) errors.value = 'Value must be positive';
      if (values.type === 'percentage' && values.value > 100) {
        errors.value = 'Percentage cannot exceed 100';
      }
      if (values.minOrderAmount < 0) {
        errors.minOrderAmount = 'Minimum order amount must be positive';
      }
      if (!values.validFrom) errors.validFrom = 'Valid from date is required';
      if (!values.validUntil) errors.validUntil = 'Valid until date is required';
      if (values.validFrom && values.validUntil && new Date(values.validFrom) >= new Date(values.validUntil)) {
        errors.validUntil = 'Valid until must be after valid from';
      }
      if (values.perUserLimit < 1) {
        errors.perUserLimit = 'Per user limit must be at least 1';
      }
      return errors;
    },
    onSubmit: async (values) => {
      try {
        const submitData = {
          ...values,
          code: values.code.toUpperCase().trim(),
          value: Number(values.value),
          minOrderAmount: Number(values.minOrderAmount),
          maxDiscount: values.maxDiscount ? Number(values.maxDiscount) : null,
          totalUsageLimit: values.totalUsageLimit ? Number(values.totalUsageLimit) : null,
          perUserLimit: Number(values.perUserLimit),
        };

        const response = selectedItem?._id
          ? await editDiscountCode({ id: selectedItem._id, data: submitData }).unwrap()
          : await createDiscountCode(submitData).unwrap();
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
      await deleteDiscountCode(selectedItem._id).unwrap();
      setSnackbar({ open: true, message: 'Discount code deleted', severity: 'success' });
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
    { id: 'code', label: 'Code', originalText: true },
    { id: 'type', label: 'Type', originalText: true },
    { id: 'value', label: 'Value', originalText: true },
    { id: 'minOrderAmount', label: 'Min Order', originalText: true },
    { id: 'validFrom', label: 'Valid From', isDate: true },
    { id: 'validUntil', label: 'Valid Until', isDate: true },
    {
      id: 'usage',
      label: 'Usage',
      originalText: true,
      render: (row: any) => `${row.usedCount || 0}/${row.totalUsageLimit || '∞'}`,
    },
    {
      id: 'status',
      label: 'Status',
      originalText: true,
      render: (row: any) => (row.status === 1 ? 'Active' : 'Inactive'),
    },
  ];

  const handleEdit = (item: any) => {
    setSelectedItem(item);
    formik.setValues({
      code: item.code || '',
      type: item.type || 'percentage',
      value: item.value || 0,
      minOrderAmount: item.minOrderAmount || 0,
      maxDiscount: item.maxDiscount || null,
      validFrom: formatDateForInput(item.validFrom),
      validUntil: formatDateForInput(item.validUntil),
      totalUsageLimit: item.totalUsageLimit || null,
      perUserLimit: item.perUserLimit || 1,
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
            {selectedItem?._id ? 'Edit Discount Code' : 'Create Discount Code'}
          </Typography>
        </Box>
        <Box component="form" onSubmit={formik.handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Code"
                name="code"
                value={formik.values.code}
                onChange={(e) =>
                  formik.setFieldValue('code', e.target.value.toUpperCase())
                }
                error={!!formik.errors.code}
                helperText={formik.errors.code || 'Alphanumeric, uppercase only'}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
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
                type="number"
                label="Minimum Order Amount"
                name="minOrderAmount"
                value={formik.values.minOrderAmount}
                onChange={formik.handleChange}
                error={!!formik.errors.minOrderAmount}
                helperText={formik.errors.minOrderAmount || '0 for no minimum'}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Max Discount (Optional)"
                name="maxDiscount"
                value={formik.values.maxDiscount || ''}
                onChange={formik.handleChange}
                error={!!formik.errors.maxDiscount}
                helperText={
                  formik.errors.maxDiscount || 'For percentage types only'
                }
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                type="datetime-local"
                label="Valid From"
                name="validFrom"
                value={formik.values.validFrom}
                onChange={formik.handleChange}
                error={!!formik.errors.validFrom}
                helperText={formik.errors.validFrom}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                type="datetime-local"
                label="Valid Until"
                name="validUntil"
                value={formik.values.validUntil}
                onChange={formik.handleChange}
                error={!!formik.errors.validUntil}
                helperText={formik.errors.validUntil}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Total Usage Limit (Optional)"
                name="totalUsageLimit"
                value={formik.values.totalUsageLimit || ''}
                onChange={formik.handleChange}
                error={!!formik.errors.totalUsageLimit}
                helperText={formik.errors.totalUsageLimit || 'Leave empty for unlimited'}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Per User Limit"
                name="perUserLimit"
                value={formik.values.perUserLimit}
                onChange={formik.handleChange}
                error={!!formik.errors.perUserLimit}
                helperText={formik.errors.perUserLimit}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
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
          Discount Codes List
        </Typography>
      </Box>

      <Card>
        <CustomTable
          data={discountCodes?.data || []}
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
          title={selectedItem?.code}
          onClose={handleClose}
          onConfirm={handleDelete}
        />
      )}
    </DashboardContent>
  );
}
