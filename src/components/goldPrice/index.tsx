import React, { useState, useEffect, useCallback } from 'react';

import TextField from '@mui/material/TextField';
import { Button, Typography } from '@mui/material';

import { getErrorMessage } from 'src/utils/error';

import {
  useGetAllPricesQuery,
  useEditPricesMutation,
  useCreatePricesMutation,
} from 'src/redux/goldPrice/goldPriceApi';

import CustomSnackbar from '../snackbar';

const INITIAL_GOLD_PRICES = {
  carat24: 0,
  carat22: 0,
  carat18: 0,
  carat14: 0,
  carat10: 0,
};

const CARAT_FIELDS = [
  { id: 'carat24', label: '24 Carat Gold Price (per gram)' },
  { id: 'carat22', label: '22 Carat Gold Price (per gram)' },
  { id: 'carat18', label: '18 Carat Gold Price (per gram)' },
  { id: 'carat14', label: '14 Carat Gold Price (per gram)' },
  { id: 'carat10', label: '10 Carat Gold Price (per gram)' },
];

const textFieldSx = {
  '& .MuiOutlinedInput-input': {
    padding: '8px',
    fontSize: '14px',
  },
};
const GoldPriceComponent = () => {
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const { data: goldPrice, refetch } = useGetAllPricesQuery(
    {},
    { refetchOnMountOrArgChange: true }
  );
  const [createPrices, { isLoading: isCreating }] = useCreatePricesMutation();
  const [editPrices, { isLoading: isUpdating }] = useEditPricesMutation();

  const [goldPrices, setGoldPrices] = useState(INITIAL_GOLD_PRICES);

  useEffect(() => {
    if (goldPrice?.data?.[0]) {
      const goldPriceData = goldPrice.data[0];
      const updatedPrices = CARAT_FIELDS.reduce((acc, { id }) => ({
        ...acc,
        [id]: goldPriceData[id] || 0
      }), INITIAL_GOLD_PRICES);
      setGoldPrices(updatedPrices);
    }
  }, [goldPrice]);

  const handleSnackbarClose = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false,message:"" }));
  }, []);

  const handleInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setGoldPrices((prev) => ({
      ...prev,
      [name]: Number(value),
    }));
  }, []);

  const handleSubmit = async () => {
    try {
      const firstPrice = goldPrice?.data?.[0];
      let response;

      if (firstPrice?._id) {
        response = await editPrices({
          id: firstPrice._id,
          data: goldPrices,
        }).unwrap();
      } else {
        response = await createPrices(goldPrices).unwrap();
      }

      setSnackbar({
        open: true,
        message: response.message || 'Success',
        severity: 'success',
      });

      refetch();
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: getErrorMessage(err),
        severity: 'error' as const,
      });
    }
  };
  return (
    <>
      <div className="w-full flex flex-col gap-4 p-4">
        <Typography variant="h6">Gold Price</Typography>
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 justify-around flex-row gap-2">
          {CARAT_FIELDS.map(({ id, label }) => (
            <div key={id} className="flex flex-col space-y-2">
              <div className="text-sm font-medium">{label}</div>
              <TextField
                id={id}
                name={id}
                type="number"
                placeholder={`Enter ${label}`}
                value={goldPrices[id as keyof typeof goldPrices]}
                onChange={handleInputChange}
                className="w-full"
                sx={textFieldSx}
              />
            </div>
          ))}
        </div>
        <div className="w-full flex justify-center">
          <Button 
            variant="contained" 
            color="inherit" 
            onClick={handleSubmit} 
            className="w-max"
            disabled={isCreating || isUpdating}
          >
            {(isCreating || isUpdating) ? "Updating..." : "Update Gold Prices"}
          </Button>
        </div>
      </div>

      <CustomSnackbar
        open={snackbar.open}
        onClose={handleSnackbarClose}
        message={snackbar.message}
        severity={snackbar.severity}
      />
    </>
  );
};

export default GoldPriceComponent;
