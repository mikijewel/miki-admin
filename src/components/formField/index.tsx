import React, { memo } from 'react'

import { Radio, Stack ,Checkbox, TextField, FormGroup, Typography, RadioGroup, FormControlLabel } from '@mui/material';


export const textFieldSx = {
    '& .MuiOutlinedInput-input': {
      padding: '8px',
      fontSize: '14px',
    },
  };

export const FormField = memo(({ label, ...props }: any) => (
    <div className="flex flex-col gap-2">
      <Typography variant="subtitle2">{label}</Typography>
      <TextField variant="outlined" className="font-normal" sx={textFieldSx} {...props} />
    </div>
  ));

  // Reusable components
export const FormLabel = memo(({ label, error }: { label: string; error?: string }) => (
  <Stack direction="row" alignItems="center" spacing={1}>
    <Typography variant="subtitle2">{label}</Typography>
    {error && (
      <Typography variant="caption" color="error">
        {error}
      </Typography>
    )}
  </Stack>
));



export const RenderOptions = memo(
  ({
    label,
    options,
    values,
    fieldName,
    setFieldValue,
    error,
    direction = 'row',
    isCheckbox = false,
  }: any) => 
    (
    <Stack spacing={1}>
      <FormLabel label={label} error={error} />
      {isCheckbox ? (
        <FormGroup sx={{ flexDirection: direction, gap: 2 }}>
          {options.map((option: any) => (
            <FormControlLabel
              key={option.value || option}
              control={
                <Checkbox
                  checked={values[fieldName].includes(option.value || option)}
                  onChange={() => {
                    const checked = values[fieldName].includes(option.value || option)
                      ? values[fieldName].filter(
                          (value: string) => value !== (option.value || option)
                        )
                      : [...values[fieldName], option.value || option];
                    setFieldValue(fieldName, checked);
                  }}
                />
              }
              label={option.label || option}
            />
          ))}
        </FormGroup>
      ) : (
        <RadioGroup sx={{ flexDirection: direction, gap: 2 }}>
          {options.map((option: any) => (
            <FormControlLabel
              key={option.value}
              value={option.value}
              control={
                <Radio
                  checked={values=== option.value}
                  onChange={() => setFieldValue(fieldName, option.value)}
                />
              }
              label={option.label}
            />
          ))}
        </RadioGroup>
      )}
    </Stack>
  )
);
