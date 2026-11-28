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
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'

import { errorMessage, fieldError } from '../api/client'
import { createUser } from '../api/users'
import type { CreateUserPayload } from '../api/users'
import type { User } from '../types'

interface CreateUserDialogProps {
  onClose: () => void
  onCreated: (user: User) => void
}

type CreateRole = CreateUserPayload['role']

export function CreateUserDialog({
  onClose,
  onCreated,
}: CreateUserDialogProps) {
  const theme = useTheme()
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<CreateRole>('AUDITOR')
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({})

  const mutation = useMutation({
    mutationFn: (payload: CreateUserPayload) => createUser(payload),
    onSuccess: (user) => onCreated(user),
  })

  const validate = (): boolean => {
    const errors: Record<string, string> = {}
    if (!username.trim()) {
      errors.username = 'Username is required.'
    }
    if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.'
    }
    if (!role) {
      errors.role = 'Choose a role.'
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
    mutation.mutate({
      username: username.trim(),
      password,
      role,
    })
  }

  const handleClose = () => {
    if (!mutation.isPending) {
      onClose()
    }
  }

  const serverError = (field: string) => fieldError(mutation.error, field)
  const hasFieldError = ['username', 'password', 'role'].some((field) =>
    Boolean(serverError(field)),
  )
  const generalError =
    mutation.error && !hasFieldError ? errorMessage(mutation.error) : null

  return (
    <Dialog
      open
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      fullScreen={fullScreen}
    >
      <DialogTitle>Create user</DialogTitle>
      <Box component="form" id="create-user-form" onSubmit={handleSubmit} noValidate>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            New users can be assigned the auditor or technician role.
            Administrator accounts are seeded and cannot be created here.
          </Typography>

          {generalError && (
            <Alert severity="error" sx={{ mb: 2 }} role="alert">
              {generalError}
            </Alert>
          )}

          <Box sx={{ display: 'grid', gap: 2 }}>
            <TextField
              label="Username"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value)
                setClientErrors((current) => ({ ...current, username: '' }))
              }}
              error={Boolean(clientErrors.username || serverError('username'))}
              helperText={
                clientErrors.username ||
                serverError('username') ||
                'Used to sign in.'
              }
              autoComplete="off"
              autoFocus
              required
              fullWidth
            />
            <TextField
              label="Password"
              type="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                setClientErrors((current) => ({ ...current, password: '' }))
              }}
              error={Boolean(clientErrors.password || serverError('password'))}
              helperText={
                clientErrors.password ||
                serverError('password') ||
                'At least 8 characters.'
              }
              autoComplete="new-password"
              required
              fullWidth
            />
            <TextField
              select
              label="Role"
              value={role}
              onChange={(event) => setRole(event.target.value as CreateRole)}
              error={Boolean(clientErrors.role || serverError('role'))}
              helperText={
                clientErrors.role ||
                serverError('role') ||
                'Auditors are read-only; technicians can load and unload.'
              }
              required
              fullWidth
            >
              <MenuItem value="AUDITOR">Auditor</MenuItem>
              <MenuItem value="TECHNICIAN">Technician</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} disabled={mutation.isPending}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="create-user-form"
            variant="contained"
            disabled={mutation.isPending}
            startIcon={
              mutation.isPending ? (
                <CircularProgress size={18} color="inherit" />
              ) : undefined
            }
          >
            {mutation.isPending ? 'Creating…' : 'Create user'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
