import type { DialogProps } from '@mui/material';

import React from 'react';

import { Divider, DialogContent, Dialog as MuiDialog } from '@mui/material';

import DialogActions from './dialogActions';

import type { Props as DialogActionProps } from './dialogActions';

interface Props
  extends Omit<DialogActionProps, 'className'>,
    Omit<DialogProps, 'title' | 'onSubmit' | 'onClose'> {
  title: React.ReactNode;
}

export default function Dialog(props: Props) {
  const {
    title,
    submitDisabled,
    submitLabel,
    onSubmit,
    onClose,
    loadingText,
    loading,
    children,
    ...dialogProps
  } = props;
  return (
    <MuiDialog
      {...dialogProps}
      PaperProps={{
        elevation: 0,
      }}
      onClose={onClose}
    >
      <h3 className="py-4 px-6">{title}</h3>
      <Divider />
      <DialogContent>{children}</DialogContent>
      <Divider />
      <DialogActions
        className="py-4 px-6"
        submitDisabled={submitDisabled}
        submitLabel={submitLabel}
        onSubmit={onSubmit}
        onClose={onClose}
        loadingText={loadingText}
        loading={loading}
      />
    </MuiDialog>
  );
}
