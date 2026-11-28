import { useMutation } from '@tanstack/react-query'
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'

import { errorMessage } from '../api/client'
import { unloadPallet } from '../api/warehouse'
import type { WarehouseLocation } from '../types'

interface UnloadDialogProps {
  location: WarehouseLocation
  onClose: () => void
  onUnloaded: (message: string) => void
}

export function UnloadDialog({
  location,
  onClose,
  onUnloaded,
}: UnloadDialogProps) {
  const theme = useTheme()
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))

  const mutation = useMutation({
    mutationFn: () => unloadPallet(location.code),
    onSuccess: (response) => onUnloaded(response.message),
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
      <DialogTitle>Unload pallet?</DialogTitle>
      <DialogContent dividers>
        <Alert severity="warning" sx={{ mb: 2 }}>
          This returns the pallet from {location.code} to A1 and removes it from
          warehouse stock. The action cannot be undone.
        </Alert>

        <Stack spacing={0.5}>
          <Typography variant="body2" color="text.secondary">
            Pallet
          </Typography>
          <Typography variant="h6" sx={{ lineHeight: 1.2 }}>
            {location.pallet?.pallet_number ?? 'Unknown pallet'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {location.pallet?.item_name ?? '—'} ·{' '}
            {location.pallet?.quantity ?? 0} units
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            From {location.code} to A1
          </Typography>
        </Stack>

        {mutation.error && (
          <Alert severity="error" sx={{ mt: 2 }} role="alert">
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
          {mutation.isPending ? 'Unloading…' : 'Unload pallet'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
