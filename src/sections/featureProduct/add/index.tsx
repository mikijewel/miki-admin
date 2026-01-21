import { useFormik } from 'formik';
import React, { useMemo, useState, useEffect, useCallback } from 'react';

import { Button, TextField } from '@mui/material';

import { getErrorMessage } from 'src/utils/error';

import {
  useEditFeatureProductMutation,
  useCreateFeatureProductMutation,
} from 'src/redux/featureProduct/featureProduct';

import Dialog from 'src/components/dialog';
import CustomSnackbar from 'src/components/snackbar';

interface FeatureProductFormValues {
  // title: string;
  // description: string;
  url: string;
  image: string | null;
}
interface Props {
  open: boolean;
  onClose: () => void;
  refetch: () => void;
  selectedItem?: any;
}

function AddProductFeature({ open, onClose, selectedItem, refetch }: Props) {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });
  const [createFeatureProduct, { isLoading }] = useCreateFeatureProductMutation();
  const [editFeatureProduct, { isLoading: isUpdating }] = useEditFeatureProductMutation();

  const validate = useCallback((values: FeatureProductFormValues) => {
    const errors: Partial<FeatureProductFormValues> = {};
    // if (!values.title) errors.title = 'Title is required';
    // if (!values.description) errors.description = 'Description is required';
    if (!values.url) errors.url = 'URL is required';
    if (!values.image) errors.image = 'Image is required';
    return errors;
  }, []);

  const formik = useFormik({
    initialValues: {
      // title: '',
      // description: '',
      url: '',
      image: null,
    },
    validate,
    onSubmit: async (values) => {
      try {
        // Add default empty values for title and description
        const submitValues = {
          title: '',
          description: '',
          ...values,
        };

        if (selectedItem && selectedItem?._id) {
          const featureProductUpdate = await editFeatureProduct({
            id: selectedItem._id,
            data: submitValues,
          }).unwrap();
          setSnackbar({ open: true, message: featureProductUpdate?.message, severity: 'success' });
        } else {
          const featureProductCreation = await createFeatureProduct(submitValues).unwrap();
          setSnackbar({
            open: true,
            message: featureProductCreation?.message,
            severity: 'success',
          });
          formik.resetForm();
          setImagePreview(null);
        }
        onClose();
        refetch();
      } catch (err) {
        setSnackbar({ open: true, message: getErrorMessage(err), severity: 'error' });
      }
    },
  });

  useEffect(() => {
    if (selectedItem) {
      const { url, image } = selectedItem;
      formik.setValues({
        // title,
        // description,
        url,
        image: image.url,
      });
      setImagePreview(image.url);
    }
  }, [selectedItem]);

  const handleImageChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.currentTarget.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onloadend = () => {
        formik.setFieldValue('image', reader.result);
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    },
    [formik]
  );

  const handleRemoveImage = useCallback(() => {
    formik.setFieldValue('image', null);
    setImagePreview(null);
  }, [formik]);

  const handleSnackbarClose = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  const featureProductForm = useMemo(
    () => (
      <div className="w-full max-w-11/12 flex flex-col gap-4">
        {/* <div className="flex flex-col gap-2">
          <div className="p1 text-base font-medium">Title</div>
          <TextField
            variant="outlined"
            name="title"
            value={formik.values.title}
            onChange={formik.handleChange}
            placeholder="Title"
            sx={{
              '& .MuiOutlinedInput-input': {
                padding: '8px',
                fontSize: '14px',
              },
            }}
            className="p1 font-normal"
            error={!!formik.errors.title}
            helperText={formik.errors.title}
          />
        </div>
        <div className="flex flex-col gap-2">
          <div className="p1 text-base font-medium">Description</div>
          <TextField
            variant="outlined"
            name="description"
            value={formik.values.description}
            onChange={formik.handleChange}
            placeholder="Description"
            sx={{
              '& .MuiOutlinedInput-input': {
                padding: '8px',
                fontSize: '14px',
              },
            }}
            className="p1 font-normal"
            error={!!formik.errors.description}
            helperText={formik.errors.description}
          />
        </div> */}
        <div className="flex flex-col gap-2">
          <div className="p1 text-base font-medium">URL</div>
          <TextField
            variant="outlined"
            name="url"
            value={formik.values.url}
            onChange={formik.handleChange}
            placeholder="ex: /find-jewellery, /wedding-engagement, /forever-diamonds "
            sx={{
              '& .MuiOutlinedInput-input': {
                padding: '8px',
                fontSize: '14px',
              },
            }}
            className="p1 font-normal"
            error={!!formik.errors.url}
            helperText={formik.errors.url}
          />
        </div>
        <div className="flex flex-col gap-2">
          <div className="p1 text-base font-medium">Select Image</div>
          {formik.errors.image && <div className="text-red-500">{formik.errors.image}</div>}
          {imagePreview ? (
            <div className="flex flex-col items-center mt-4 gap-2">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full max-h-40 max-w-xs object-contain border border-gray-300 rounded-lg"
              />
              <Button variant="contained" color="secondary" onClick={handleRemoveImage}>
                Remove Image
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-center w-full">
              <label
                htmlFor="dropzone-file"
                className="flex flex-col items-center justify-center w-full h-40 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
              >
                <div className="flex flex-col items-center justify-center py-4">
                  <svg
                    className="w-8 h-8 mb-4 text-gray-500 "
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 20 16"
                  >
                    <path
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                    />
                  </svg>
                  <p className="mb-2 text-sm text-gray-500 ">
                    <span className="font-semibold">Click to upload</span> or drag and drop
                  </p>
                  <p className="text-xs text-gray-500 ">PNG, JPG, JPEG, WEBP</p>
                </div>
                <input
                  id="dropzone-file"
                  type="file"
                  className="hidden"
                  onChange={handleImageChange}
                  accept="image/png,image/jpeg,image/jpg,image/webp"
                />
              </label>
            </div>
          )}
        </div>
      </div>
    ),
    [formik, imagePreview, handleImageChange, handleRemoveImage]
  );
  return (
    <>
      <Dialog
        title="Add Featured Product"
        onClose={onClose}
        open={open}
        onSubmit={formik.handleSubmit}
        submitLabel={selectedItem && selectedItem?._id ? 'Update' : 'Create'}
        fullWidth
        loading={isLoading || isUpdating}
        loadingText={selectedItem && selectedItem?._id ? 'Updating...' : 'Creating...'}
        submitDisabled={Boolean(!formik.isValid || formik.isSubmitting)}
      >
        {featureProductForm}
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

export default AddProductFeature;
