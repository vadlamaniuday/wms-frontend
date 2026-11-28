import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'

import { ApiError, errorMessage, fieldError } from '../api/client'
import { loadPallet } from '../api/warehouse'
import type { LoadPayload } from '../api/warehouse'
import type { WarehouseLocation } from '../types'

interface LoadDialogProps {
  freeLocations: WarehouseLocation[]
  initialDestination?: string
  onClose: () => void
  onLoaded: (message: string, destination: string) => void
  onConflict: () => void
}

interface LoadFormState {
  palletNumber: string
  barcode: string
  itemName: string
  quantity: string
  destination: string
}

type FormErrors = Partial<Record<keyof LoadFormState, string>>

const TEXT_FIELDS: Array<{
  key: keyof LoadFormState
  label: string
  autoComplete?: string
  helper: string
}> = [
  {
    key: 'palletNumber',
    label: 'Pallet number',
    helper: 'Unique identifier printed on the pallet.',
  },
  {
    key: 'barcode',
    label: 'Barcode',
    helper: 'Scanned barcode for this pallet.',
  },
  {
    key: 'itemName',
    label: 'Item name',
    helper: 'Product or item stored on the pallet.',
  },
]

export function LoadDialog({
  freeLocations,
  initialDestination,
  onClose,
  onLoaded,
  onConflict,
}: LoadDialogProps) {
  const theme = useTheme()
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const initialIsFree = freeLocations.some(
    (location) => location.code === initialDestination,
  )
  const [form, setForm] = useState<LoadFormState>({
    palletNumber: '',
    barcode: '',
    itemName: '',
    quantity: '',
    destination: initialIsFree ? (initialDestination ?? '') : '',
  })
  const [clientErrors, setClientErrors] = useState<FormErrors>({})

  const mutation = useMutation({
    mutationFn: (payload: LoadPayload) => loadPallet(payload),
    onSuccess: (response) => {
      onLoaded(
        response.message,
        response.pallet.location ?? form.destination,
      )
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        onConflict()
      }
    },
  })

  const setField = <K extends keyof LoadFormState>(
    key: K,
    value: LoadFormState[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }))
    setClientErrors((current) => ({ ...current, [key]: undefined }))
  }

  const validate = (): boolean => {
    const errors: FormErrors = {}
    if (!form.palletNumber.trim()) {
      errors.palletNumber = 'Pallet number is required.'
    }
    if (!form.barcode.trim()) {
      errors.barcode = 'Barcode is required.'
    }
    if (!form.itemName.trim()) {
      errors.itemName = 'Item name is required.'
    }
    const quantity = Number(form.quantity)
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 100_000
    ) {
      errors.quantity = 'Enter a whole number between 1 and 100,000.'
    }
    if (!form.destination) {
      errors.destination = 'Choose a free storage location.'
    }
    setClientErrors(errors)
    return Object.keys(errors).length === 0
  }

  const serverFieldError = (field: string) =>
    fieldError(mutation.error, field)
  const hasServerFieldErrors = [
    'pallet_number',
    'barcode',
    'item_name',
    'quantity',
    'destination',
  ].some((field) => Boolean(serverFieldError(field)))
  const generalError =
    mutation.error && !hasServerFieldErrors
      ? errorMessage(mutation.error)
      : null

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validate()) {
      return
    }
    mutation.reset()
    mutation.mutate({
      pallet_number: form.palletNumber.trim(),
      barcode: form.barcode.trim(),
      item_name: form.itemName.trim(),
      quantity: Number(form.quantity),
      destination: form.destination,
    })
  }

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
      maxWidth="sm"
      fullScreen={fullScreen}
    >
      <DialogTitle>Load pallet</DialogTitle>
      <Box component="form" id="load-pallet-form" onSubmit={handleSubmit} noValidate>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            The pallet is palletized at A1, then transferred by the shuttle to
            the selected free storage location.
          </Typography>

          {freeLocations.length === 0 && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              All 24 storage locations are occupied. Unload a pallet before
              loading another.
            </Alert>
          )}

          {generalError && (
            <Alert severity="error" sx={{ mb: 2 }} role="alert">
              {generalError}
            </Alert>
          )}

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2,
            }}
          >
            {TEXT_FIELDS.map((field) => (
              <TextField
                key={field.key}
                label={field.label}
                value={form[field.key]}
                onChange={(event) => setField(field.key, event.target.value)}
                autoComplete={field.autoComplete}
                error={Boolean(
                  clientErrors[field.key] ||
                    serverFieldError(
                      field.key === 'palletNumber'
                        ? 'pallet_number'
                        : field.key === 'itemName'
                          ? 'item_name'
                          : field.key,
                    ),
                )}
                helperText={
                  clientErrors[field.key] ??
                  serverFieldError(
                    field.key === 'palletNumber'
                      ? 'pallet_number'
                      : field.key === 'itemName'
                        ? 'item_name'
                        : field.key,
                  ) ??
                  field.helper
                }
                required
                fullWidth
                autoFocus={field.key === 'palletNumber'}
              />
            ))}

            <TextField
              label="Quantity"
              type="number"
              value={form.quantity}
              onChange={(event) => setField('quantity', event.target.value)}
              error={Boolean(
                clientErrors.quantity ?? serverFieldError('quantity'),
              )}
              helperText={
                clientErrors.quantity ??
                serverFieldError('quantity') ??
                'Whole units on the pallet.'
              }
              slotProps={{ htmlInput: { min: 1, max: 100000 } }}
              required
              fullWidth
            />

            <TextField
              select
              label="Destination location"
              value={form.destination}
              onChange={(event) => setField('destination', event.target.value)}
              error={Boolean(
                clientErrors.destination ?? serverFieldError('destination'),
              )}
              helperText={
                clientErrors.destination ??
                serverFieldError('destination') ??
                'Only free storage locations are listed.'
              }
              required
              fullWidth
              disabled={freeLocations.length === 0}
            >
              {freeLocations.map((location) => (
                <MenuItem key={location.code} value={location.code}>
                  {location.code} — free
                </MenuItem>
              ))}
            </TextField>
          </Box>

          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
              Pallet number and barcode must be unique across all pallets,
              including unloaded ones.
            </Typography>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="load-pallet-form"
            variant="contained"
            disabled={mutation.isPending || freeLocations.length === 0}
            startIcon={
              mutation.isPending ? (
                <CircularProgress size={18} color="inherit" />
              ) : undefined
            }
          >
            {mutation.isPending ? 'Loading pallet…' : 'Load pallet'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
