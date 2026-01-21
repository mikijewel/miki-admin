import { createPortal } from 'react-dom';

import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

interface CustomSnackbarProps {
  open: boolean;
  onClose: () => void;
  message: string;
  severity: 'success' | 'error' | 'info' | 'warning';
}

const CustomSnackbar = ({ open, onClose, message, severity }: CustomSnackbarProps) => {
  const snackbarContent = (
    <Snackbar 
      open={open} 
      autoHideDuration={6000} 
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      sx={{
        zIndex: 99999,
        position: 'fixed',
        '& .MuiSnackbar-root': {
          zIndex: 99999,
        }
      }}
    >
      <Alert 
        onClose={onClose} 
        severity={severity} 
        sx={{ 
          width: '100%',
          zIndex: 99999,
          boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.15)',
          minWidth: '300px',
          position: 'relative'
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );

  // Render in a portal to ensure it appears above all other components
  return typeof document !== 'undefined' 
    ? createPortal(snackbarContent, document.body)
    : snackbarContent;
};

export default CustomSnackbar;
