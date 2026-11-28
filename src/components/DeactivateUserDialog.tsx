import { useMutation } from '@tanstack/react-query'
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'

import { errorMessage } from '../api/client'
import { updateUser } from '../api/users'
import type { User } from '../types'

interface DeactivateUserDialogProps {
  user: User
  onClose: () => void
  onDeactivated: (user: User) => void
}

export function DeactivateUserDialog({
  user,
  onClose,
  onDeactivated,
}: DeactivateUserDialogProps) {
  const theme = useTheme()
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))

  const mutation = useMutation({
    mutationFn: () => updateUser(user.id, { is_active: false }),
    onSuccess: (updated) => onDeactivated(updated),
  })

  const handleClose = () => {
    if (!mutation.isPending) {
      onClose()
    }
  }

  return (
    <Dialog
      open
      onClose={handleClose}
      fullWidth
      maxWidth="xs"
      fullScreen={fullScreen}
    >
      <DialogTitle>Deactivate access?</DialogTitle>
      <DialogContent dividers>
        <Alert severity="warning" sx={{ mb: 2 }}>
          <Typography variant="body2">
            <strong>{user.username}</strong> will no longer be able to sign in.
            Existing sessions are ended immediately. The account and its history
            are retained, and access can be restored later.
          </Typography>
        </Alert>

        {mutation.error && (
          <Alert severity="error" role="alert">
            {errorMessage(mutation.error)}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={handleClose} disabled={mutation.isPending}>
          Cancel
        </Button>
        <Button
          color="error"
          variant="contained"
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending}
          startIcon={
            mutation.isPending ? (
              <CircularProgress size={18} color="inherit" />
            ) : undefined
          }
        >
          {mutation.isPending ? 'Deactivating…' : 'Deactivate user'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
