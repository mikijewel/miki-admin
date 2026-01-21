 import { useFormik } from 'formik';
import React, { useMemo, useState, useEffect, useCallback } from 'react';

import { Button, TextField, Grid } from '@mui/material';

import { getErrorMessage } from 'src/utils/error';

import {
  useEditHomeBannerMutation,
  useCreateHomeBannerMutation,
} from 'src/redux/homeBanner/homeBannerApi';

import Dialog from 'src/components/dialog';
import CustomSnackbar from 'src/components/snackbar';

interface HomeBannerFormValues {
  title: string;
  description: string;
  url: string;
  desktopImage: string | null;
  mobileImage: string | null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  refetch: () => void;
  selectedItem?: any;
}

function AddHomeBanner({ open, onClose, selectedItem, refetch }: Props) {
  const [desktopImagePreview, setDesktopImagePreview] = useState<string | null>(null);
  const [mobileImagePreview, setMobileImagePreview] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const [createHomeBanner, { isLoading }] = useCreateHomeBannerMutation();
  const [editHomeBanner, { isLoading: isUpdating }] = useEditHomeBannerMutation();

  const validate = useCallback((values: HomeBannerFormValues) => {
    const errors: Partial<HomeBannerFormValues> = {};
    if (!values.title) errors.title = 'Title is required';
    if (!values.description) errors.description = 'Description is required';
    if (!values.url) errors.url = 'URL is required';
    if (!values.desktopImage) errors.desktopImage = 'Desktop image is required';
    if (!values.mobileImage) errors.mobileImage = 'Mobile image is required';
    return errors;
  }, []);

  const formik = useFormik({
    initialValues: {
      title: '',
      description: '',
      url: '',
      desktopImage: null,
      mobileImage: null,
    },
    validate,
    onSubmit: async (values) => {
      try {
        if (selectedItem && selectedItem?._id) {
          const homeBannerUpdate = await editHomeBanner({
            id: selectedItem._id,
            data: values,
          }).unwrap();
          setSnackbar({ open: true, message: homeBannerUpdate?.message, severity: 'success' });
        } else {
          const homeBannerCreation = await createHomeBanner(values).unwrap();
          setSnackbar({
            open: true,
            message: homeBannerCreation?.message,
            severity: 'success',
          });
          formik.resetForm();
          setDesktopImagePreview(null);
          setMobileImagePreview(null);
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
      const { title, description, url, desktopImage, mobileImage, image } = selectedItem;
      formik.setValues({
        title: title || '',
        description: description || '',
        url: url || '',
        desktopImage: desktopImage?.url || image?.url || null,
        mobileImage: mobileImage?.url || image?.url || null,
      });
      setDesktopImagePreview(desktopImage?.url || image?.url || null);
      setMobileImagePreview(mobileImage?.url || image?.url || null);
    } else {
      // Reset form when opening for new item
      formik.resetForm();
      setDesktopImagePreview(null);
      setMobileImagePreview(null);
    }
  }, [selectedItem, open]);

  const handleImageChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>, type: 'desktop' | 'mobile') => {
      const file = event.currentTarget.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'desktop') {
          formik.setFieldValue('desktopImage', reader.result);
          setDesktopImagePreview(reader.result as string);
        } else {
          formik.setFieldValue('mobileImage', reader.result);
          setMobileImagePreview(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    },
    [formik]
  );

  const handleRemoveImage = useCallback((type: 'desktop' | 'mobile') => {
    if (type === 'desktop') {
      formik.setFieldValue('desktopImage', null);
      setDesktopImagePreview(null);
    } else {
      formik.setFieldValue('mobileImage', null);
      setMobileImagePreview(null);
    }
  }, [formik]);

  const handleSnackbarClose = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  const renderImageUpload = (type: 'desktop' | 'mobile', preview: string | null, error?: string) => (
    <div className="flex flex-col gap-2">
      <div className="p1 text-base font-medium">
        {type === 'desktop' ? 'Desktop Image' : 'Mobile Image'}
      </div>
      {error && <div className="text-red-500">{error}</div>}
      {preview ? (
        <div className="flex flex-col items-center mt-4 gap-2">
          <img
            src={preview}
            alt={`${type} preview`}
            className="w-full max-h-40 max-w-xs object-contain border border-gray-300 rounded-lg"
          />
          <Button variant="contained" color="secondary" onClick={() => handleRemoveImage(type)}>
            Remove Image
          </Button>
        </div>
      ) : (
        <div className="flex items-center justify-center w-full">
          <label
            htmlFor={`dropzone-file-${type}`}
            className="flex flex-col items-center justify-center w-full h-40 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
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
              <p className="text-xs text-gray-500 mt-1">
                {type === 'desktop' ? 'Recommended: 1920x1080' : 'Recommended: 768x1024'}
              </p>
            </div>
            <input
              id={`dropzone-file-${type}`}
              type="file"
              className="hidden"
              onChange={(e) => handleImageChange(e, type)}
              accept="image/png,image/jpeg,image/jpg,image/webp"
            />
          </label>
        </div>
      )}
    </div>
  );

  const homeBannerForm = useMemo(
    () => (
      <div className="w-full max-w-11/12 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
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
        </div>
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

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            {renderImageUpload('desktop', desktopImagePreview, formik.errors.desktopImage)}
          </Grid>
          <Grid item xs={12} md={6}>
            {renderImageUpload('mobile', mobileImagePreview, formik.errors.mobileImage)}
          </Grid>
        </Grid>
      </div>
    ),
    [formik, desktopImagePreview, mobileImagePreview, handleImageChange, handleRemoveImage, renderImageUpload]
  );

  return (
    <>
      <Dialog
        title={selectedItem && selectedItem?._id ? 'Edit Home Banner' : 'Add Home Banner'}
        onClose={onClose}
        open={open}
        onSubmit={formik.handleSubmit}
        submitLabel={selectedItem && selectedItem?._id ? 'Update' : 'Create'}
        fullWidth
        loading={isLoading || isUpdating}
        loadingText={selectedItem && selectedItem?._id ? 'Updating...' : 'Creating...'}
        submitDisabled={Boolean(!formik.isValid || formik.isSubmitting)}
      >
        {homeBannerForm}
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

export default AddHomeBanner;
