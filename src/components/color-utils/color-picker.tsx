import type { BoxProps } from '@mui/material/Box';

import { forwardRef, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import ButtonBase from '@mui/material/ButtonBase';
import { alpha as hexAlpha } from '@mui/material/styles';

import { colorCode, snakeCaseToWords } from 'src/utils/function';

import { varAlpha } from 'src/theme/styles';

import { Iconify } from '../iconify';

import type { ColorPickerProps } from './types';

// ----------------------------------------------------------------------

export const ColorPicker = forwardRef<HTMLDivElement, BoxProps & ColorPickerProps>(
  ({ colors, selected, onSelectColor, limit = 'auto', sx, slotProps, ...other }, ref) => {
    const singleSelect = typeof selected === 'string';

    const handleSelect = useCallback(
      (color: string) => {
        if (singleSelect) {
          if (color !== selected) {
            onSelectColor(color);
          }
        } else {
          const newSelected = selected.includes(color)
            ? selected.filter((value) => value !== color)
            : [...selected, color];

          onSelectColor(newSelected);
        }
      },
      [onSelectColor, selected, singleSelect]
    );

    return (
      <Box
        ref={ref}
        component="ul"
        sx={{
          flexWrap: 'wrap',
          flexDirection: 'row',
          display: 'inline-flex',
          ...(limit !== 'auto' && {
            width: limit * 36,
            justifyContent: 'flex-end',
          }),
          ...sx,
        }}
        {...other}
      >
        {colors.map((color) => {
          const colorValue = typeof color === 'string' ? color : color.value;
          const colorLabel = typeof color === 'string' ? colorCode(color) : colorCode(color.label);
          const hasSelected = singleSelect
            ? selected === colorValue
            : selected.includes(colorValue);
          return (
            <Box
              component="li"
              key={colorValue}
              sx={{
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 0.5,
                margin: '0 8px',
              }}
            >
              <ButtonBase
                aria-label={colorLabel}
                onClick={() => handleSelect(colorValue)}
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  ...slotProps?.button,
                }}
              >
                <Stack
                  alignItems="center"
                  justifyContent="center"
                  sx={(theme) => ({
                    width: 20,
                    height: 20,
                    bgcolor: colorLabel,
                    borderRadius: '50%',
                    border: `solid 1px ${varAlpha(theme.vars.palette.grey['500Channel'], 0.16)}`,
                    ...(hasSelected && {
                      transform: 'scale(1.3)',
                      boxShadow: `4px 4px 8px 0 ${hexAlpha(colorLabel, 0.48)}`,
                      outline: `solid 2px ${hexAlpha(colorLabel, 0.08)}`,
                      transition: theme.transitions.create('all', {
                        duration: theme.transitions.duration.shortest,
                      }),
                    }),
                  })}
                >
                  <Iconify
                    width={hasSelected ? 12 : 0}
                    icon="eva:checkmark-fill"
                    sx={(theme) => ({
                      color: theme.palette.getContrastText(colorLabel),
                      transition: theme.transitions.create('all', {
                        duration: theme.transitions.duration.shortest,
                      }),
                    })}
                  />
                </Stack>
              </ButtonBase>
              <Box
                component="span"
                sx={{
                  fontSize: '12px',
                  color: 'text.secondary',
                }}
              >
                {snakeCaseToWords(colorValue)}
              </Box>
            </Box>
          );
        })}
      </Box>
    );
  }
);
