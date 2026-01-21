import type { Theme, SxProps } from '@mui/material/styles';

// ----------------------------------------------------------------------

export type ColorPickerProps = {
  multi?: boolean;
  colors: Array<{ value: string; label: string }> | string[];
  selected: string | string[];
  limit?: 'auto' | number;
  onSelectColor: (color: string | string[]) => void;
  slotProps?: {
    button?: SxProps<Theme>;
  };
};

export type ColorPreviewProps = {
  limit?: number;
  colors: ColorPickerProps['colors'];
};
