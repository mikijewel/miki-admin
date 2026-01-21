import { useFormik } from 'formik';
import { useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import { LoadingButton } from '@mui/lab';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { getErrorMessage } from 'src/utils/error';

import { DashboardContent } from 'src/layouts/dashboard';
import {
  useEditBestSellerMutation,
  useGetAllBestSellersQuery,
  useCreateBestSellerMutation,
} from 'src/redux/bestSeller/bestSellerApi';

import { Iconify } from 'src/components/iconify';
import CustomSnackbar from 'src/components/snackbar';

interface BestSellerFormValues {
  // title: string;
  // description: string;
  url: string;
  image: string | null;
}

export function BestSellerView() {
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

  const [createBestSeller, { isLoading }] = useCreateBestSellerMutation();
  const { data: bestSeller, refetch: refetchBestSellers } = useGetAllBestSellersQuery(
    {},
    { refetchOnMountOrArgChange: true }
  );
  const [editBestSeller, { isLoading: isLoadingEdit }] = useEditBestSellerMutation();

  const validate = useCallback((values: BestSellerFormValues) => {
    const errors: Partial<BestSellerFormValues> = {};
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

        if (bestSeller?.data && bestSeller.data.length > 0) {
          const bannerEdit = await editBestSeller({
            id: bestSeller.data[0]._id,
            data: submitValues,
          }).unwrap();
          setSnackbar({ open: true, message: bannerEdit?.message, severity: 'success' });
        } else {
          const bannerCreation = await createBestSeller(submitValues).unwrap();
          setSnackbar({ open: true, message: bannerCreation?.message, severity: 'success' });
          formik.resetForm();
          setImagePreview(null);
        }
        refetchBestSellers();
      } catch (err) {
        setSnackbar({ open: true, message: getErrorMessage(err), severity: 'error' });
      }
    },
  });

  useEffect(() => {
    if (bestSeller?.data && bestSeller?.data.length > 0) {
      const banner = bestSeller.data[0];
      formik.setValues({
        // title: banner.title,
        // description: banner.description,
        url: banner.url,
        image: banner.image.url,
      });
      setImagePreview(banner.image.url);
    }
  }, [bestSeller?.data]);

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

  const bestSellerForm = useMemo(
    () => (
      <div className="w-full max-w-11/12 flex flex-col gap-4 p-8">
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
        <div className="flex justify-end">
          <LoadingButton
            variant="contained"
            color="inherit"
            startIcon={<Iconify icon="mingcute:add-line" />}
            disabled={Boolean(!formik.isValid || formik.isSubmitting)}
            onClick={(e) => {
              e.preventDefault();
              formik.handleSubmit();
            }}
            loading={isLoading || isLoadingEdit}
            loadingIndicator={
              bestSeller?.data && bestSeller?.data.length > 0 && bestSeller?.data[0]._id
                ? 'Updating...'
                : 'Creating...'
            }
            className="cursor-pointer"
          >
            {bestSeller?.data && bestSeller?.data.length > 0 && bestSeller?.data[0]._id
              ? 'Update'
              : 'Create'}
          </LoadingButton>
        </div>
      </div>
    ),
    [
      formik,
      imagePreview,
      handleImageChange,
      handleRemoveImage,
      isLoading,
      isLoadingEdit,
      bestSeller,
    ]
  );

  return (
    <>
      <DashboardContent>
        <Box display="flex" alignItems="center" mb={5}>
          <Typography variant="h4" flexGrow={1}>
            Best Sellers
          </Typography>
        </Box>

        <Card>{bestSellerForm}</Card>
      </DashboardContent>

      <CustomSnackbar
        open={snackbar.open}
        onClose={handleSnackbarClose}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </>
  );
}
