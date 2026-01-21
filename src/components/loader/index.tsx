import { Box } from '@mui/material';
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';

import { varAlpha } from 'src/theme/styles';

interface LoadingComponentProps {
  width?: number | string;
  maxWidth?: number | string;
  bgcolor?: (theme: any) => string;
}

const LoadingComponent = ({
  width = 1,
  maxWidth = 320,
  bgcolor = (theme: any) => varAlpha(theme.vars.palette.text.primaryChannel, 0.16),
}: LoadingComponentProps) => (
  <Box display="flex" alignItems="center" justifyContent="center" flex="1 1 auto">
    <LinearProgress
      sx={{
        width,
        maxWidth,
        bgcolor,
        [`& .${linearProgressClasses.bar}`]: { bgcolor: 'text.primary' },
      }}
    />
  </Box>
);

export default LoadingComponent;
