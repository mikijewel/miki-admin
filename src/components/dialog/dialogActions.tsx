import type { DialogActionsProps } from '@mui/material';

import Button from '@mui/material/Button';
import LoadingButton from '@mui/lab/LoadingButton';
import { DialogActions as MuiDialogActions } from '@mui/material';

export interface Props {
  submitDisabled?: boolean;
  cancelDisabled?: boolean;
  submitLabel?: string;
  closeLabel?: string;
  loadingText?: string;
  loading?: boolean;
  onSubmit: () => void;
  onClose: () => void;
  className?: DialogActionsProps['className'];
}

export default function DialogActions(props: Props) {
  const {
    submitDisabled,
    submitLabel,
    closeLabel,
    onSubmit,
    onClose,
    loadingText,
    loading,
    cancelDisabled,
    ...dialogActionProps
  } = props;

  return (
    <MuiDialogActions {...dialogActionProps}>
      <Button disabled={cancelDisabled} variant="outlined" className="mr-2" onClick={onClose}>
        {closeLabel || 'Cancel'}
      </Button>
      <LoadingButton
        variant="contained"
        disabled={submitDisabled}
        onClick={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        loading={loading}
        loadingIndicator={loadingText}
      >
        {submitLabel || 'Submit'}
      </LoadingButton>
    </MuiDialogActions>
  );
}
