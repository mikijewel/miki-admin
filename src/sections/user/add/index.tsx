import { useFormik } from 'formik';
import React, { useState } from 'react';

import { getErrorMessage } from 'src/utils/error';

import { useAddUserMutation } from 'src/redux/user/userApi';

import Dialog from 'src/components/dialog';
import CustomSnackbar from 'src/components/snackbar';
import { FormField, RenderOptions } from 'src/components/formField';

interface Props {
  open: boolean;
  onClose: () => void;
  selectedItem: any;
  refetch: () => void;
}

interface FormValues {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
}

const ROLE_OPTIONS = [
  { label: 'Admin', value: 'admin' },
  { label: 'User', value: 'user' },
];

function AddUser({ open, onClose, selectedItem, refetch }: Props) {
  const [addUser] = useAddUserMutation();
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });
  const handleSnackbarClose = () => setSnackbar((prev) => ({ ...prev, open: false }));

  const validate = (values: FormValues) => {
    const errors: Partial<FormValues> = {};
    if (!values.firstName) {
      errors.firstName = 'First Name is required';
    }
    if (!values.lastName) {
      errors.lastName = 'Last Name is required';
    }
    if (!values.email) {
      errors.email = 'Email is required';
    }
    if (!values.password) {
      errors.password = 'Password is required';
    }
    if (!values.confirmPassword) {
      errors.confirmPassword = 'Confirm Password is required';
    }
    if (values.password !== values.confirmPassword) {
      errors.confirmPassword = 'Password and Confirm Password do not match';
    }
    if (!values.role) {
      errors.role = 'Role is required';
    }

    return errors;
  };

  const formik = useFormik<FormValues>({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: ''
    },
    validate,
    onSubmit: async (values) => {
      try {
        const response = await addUser(values).unwrap();
        setSnackbar({ open: true, message: response?.message, severity: 'success' });
        formik.resetForm();
        refetch?.();
        onClose();
      } catch (err) {
        setSnackbar({ open: true, message: getErrorMessage(err), severity: 'error' });
      }
    },
  });

  return (
    <>
      <Dialog
        title={selectedItem?._id ? 'Update User' : 'Add User'}
        onClose={onClose}
        open={open}
        onSubmit={formik.handleSubmit}
        submitLabel={selectedItem?._id ? 'Update' : 'Create'}
        fullWidth
        submitDisabled={!formik.isValid || formik.isSubmitting}
        loading={formik.isSubmitting}
        loadingText="Creating User..."
      >
        <div className="w-full max-w-11/12 flex flex-col gap-2">
          <FormField
            label="First Name"
            name="firstName"
            value={formik.values.firstName}
            onChange={formik.handleChange}
            placeholder="First Name"
            error={!!formik.errors.firstName}
            helperText={formik.errors.firstName}
          />
          <FormField
            label="Last Name"
            name="lastName"
            value={formik.values.lastName}
            onChange={formik.handleChange}
            placeholder="Last Name"
            error={!!formik.errors.lastName}
            helperText={formik.errors.lastName}
          />
          <FormField
            label="Email"
            name="email"
            value={formik.values.email}
            onChange={formik.handleChange}
            placeholder="Email"
            error={!!formik.errors.email}
            helperText={formik.errors.email}
          />
          <FormField
            label="Password"
            name="password"
            type="password"
            value={formik.values.password}
            onChange={formik.handleChange}
            placeholder="Password"
            error={!!formik.errors.password}
            helperText={formik.errors.password}
          />
          <FormField
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            value={formik.values.confirmPassword}
            onChange={formik.handleChange}
            placeholder="Confirm Password"
            error={!!formik.errors.confirmPassword}
            helperText={formik.errors.confirmPassword}
          />

          <RenderOptions
            label="Role"
            options={ROLE_OPTIONS}
            values={formik.values.role}
            fieldName="role"
            setFieldValue={formik.setFieldValue}
            error={!!formik.errors.role}
            helperText={formik.errors.role}
          />
        </div>
      </Dialog>
      <CustomSnackbar
        open={snackbar.open}
        onClose={handleSnackbarClose}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </>
  );
}

export default AddUser;
