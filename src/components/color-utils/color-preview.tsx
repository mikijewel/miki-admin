import type { BoxProps } from '@mui/material/Box';

import { forwardRef } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

import { colorCode } from 'src/utils/function';

import { varAlpha } from 'src/theme/styles';

import type { ColorPreviewProps } from './types';


// ----------------------------------------------------------------------
export const ColorPreview = forwardRef<HTMLDivElement, BoxProps & ColorPreviewProps>(
  ({ colors, limit = 3, sx, ...other }, ref) => {
    const colorsRange = colors.slice(0, limit);

    const restColors = colors.length - limit;



    return (
      <Box
        ref={ref}
        sx={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: 0.5,
          ...sx,
        }}
        {...other}
      >
        {colorsRange.map((color, index) => {
          const colorValue = typeof color === 'string' ? color : color.value;
          const colorName = typeof color === 'string' ? color : color.label || color.value;
          
          return (
            <Box
              key={colorValue + index}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                maxWidth: 100, 
              }}
            >
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  bgcolor: colorCode(colorValue),
                  borderRadius: '50%',
                  border: (theme) => `solid 2px ${theme.vars.palette.background.paper}`,
                  boxShadow: (theme) =>
                    `inset -1px 1px 2px ${varAlpha(theme.vars.palette.common.blackChannel, 0.24)}`,
                  flexShrink: 0,
                }}
              />
              <Typography 
                variant="caption" 
                sx={{ 
                  textTransform: 'capitalize', 
                  fontSize: '0.75rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {colorName}
              </Typography>
            </Box>
          );
        })}

        {colors.length > limit && (
          <Typography variant="caption" sx={{ ml: 1, fontWeight: 'medium' }}>
            {`+${restColors} more`}
          </Typography>
        )}
      </Box>
    );
  }
);
