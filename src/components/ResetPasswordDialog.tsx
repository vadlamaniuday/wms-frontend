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
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'

import { errorMessage, fieldError } from '../api/client'
import { resetUserPassword } from '../api/users'
import type { User } from '../types'

interface ResetPasswordDialogProps {
  user: User
  onClose: () => void
  onReset: (message: string) => void
}

export function ResetPasswordDialog({
  user,
  onClose,
  onReset,
}: ResetPasswordDialogProps) {
  const theme = useTheme()
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({})

  const mutation = useMutation({
    mutationFn: (newPassword: string) =>
      resetUserPassword(user.id, newPassword),
    onSuccess: (response) => onReset(response.message),
  })

  const validate = (): boolean => {
    const errors: Record<string, string> = {}
    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.'
    }
    if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords do not match.'
    }
    setClientErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!validate()) {
      return
    }
    mutation.reset()
    mutation.mutate(password)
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
      maxWidth="xs"
      fullScreen={fullScreen}
    >
      <DialogTitle>Reset password</DialogTitle>
      <Box
        component="form"
        id="reset-password-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Set a new password for <strong>{user.username}</strong>. All of this
            user's existing sessions will be signed out.
          </Typography>

          {mutation.error && (
            <Alert severity="error" sx={{ mb: 2 }} role="alert">
              {errorMessage(mutation.error)}
            </Alert>
          )}

          <Box sx={{ display: 'grid', gap: 2 }}>
            <TextField
              label="New password"
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setClientErrors((current) => ({ ...current, password: '' }))
              }}
              error={Boolean(
                clientErrors.password || fieldError(mutation.error, 'password'),
              )}
              helperText={
                clientErrors.password ||
                fieldError(mutation.error, 'password') ||
                'At least 8 characters.'
              }
              autoComplete="new-password"
              autoFocus
              required
              fullWidth
            />
            <TextField
              label="Confirm password"
              type="password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value)
                setClientErrors((current) => ({
                  ...current,
                  confirmPassword: '',
                }))
              }}
              error={Boolean(clientErrors.confirmPassword)}
              helperText={clientErrors.confirmPassword || 'Repeat the password.'}
              autoComplete="new-password"
              required
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="reset-password-form"
            variant="contained"
            disabled={mutation.isPending}
            startIcon={
              mutation.isPending ? (
                <CircularProgress size={18} color="inherit" />
              ) : undefined
            }
          >
            {mutation.isPending ? 'Resetting…' : 'Reset password'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
