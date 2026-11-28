import { useState } from 'react'
import type { MouseEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import MoreVertIcon from '@mui/icons-material/MoreVert'

import { errorMessage } from '../api/client'
import { updateUser } from '../api/users'
import { useAuth } from '../auth/useAuth'
import { CreateUserDialog } from '../components/CreateUserDialog'
import { DeactivateUserDialog } from '../components/DeactivateUserDialog'
import { PageHeader } from '../components/PageHeader'
import { ResetPasswordDialog } from '../components/ResetPasswordDialog'
import { useUsers } from '../hooks/useUsers'
import type { Role, User } from '../types'
import { formatDateTime } from '../utils/format'

const ROLE_COLOR: Record<Role, 'secondary' | 'primary' | 'default'> = {
  ADMIN: 'secondary',
  AUDITOR: 'primary',
  TECHNICIAN: 'default',
}

interface SnackMessage {
  message: string
  severity: 'success' | 'error'
}

interface MenuState {
  anchor: HTMLElement
  user: User
}

function RoleChip({ role, label }: { role: Role; label: string }) {
  return (
    <Chip
      size="small"
      label={label}
      color={ROLE_COLOR[role]}
      variant={role === 'TECHNICIAN' ? 'outlined' : 'filled'}
    />
  )
}

function StatusChip({ active }: { active: boolean }) {
  return (
    <Chip
      size="small"
      label={active ? 'Active' : 'Inactive'}
      color={active ? 'success' : 'default'}
      variant={active ? 'outlined' : 'filled'}
    />
  )
}

export function UsersPage() {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const { user: currentUser } = useAuth()
  const queryClient = useQueryClient()
  const users = useUsers()
  const [query, setQuery] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [resetUser, setResetUser] = useState<User | null>(null)
  const [deactivateUser, setDeactivateUser] = useState<User | null>(null)
  const [menu, setMenu] = useState<MenuState | null>(null)
  const [snack, setSnack] = useState<SnackMessage | null>(null)

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['users'] })
  }

  const roleMutation = useMutation({
    mutationFn: ({
      id,
      role,
    }: {
      id: number
      role: Extract<Role, 'AUDITOR' | 'TECHNICIAN'>
    }) => updateUser(id, { role }),
    onSuccess: (updated) => {
      invalidate()
      setSnack({
        message: `${updated.username} is now ${updated.role_display.toLowerCase()}.`,
        severity: 'success',
      })
    },
    onError: (error) => {
      setSnack({ message: errorMessage(error), severity: 'error' })
    },
  })

  const activeMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      updateUser(id, { is_active: isActive }),
    onSuccess: (updated) => {
      invalidate()
      setSnack({
        message: `${updated.username} was ${
          updated.is_active ? 'reactivated' : 'deactivated'
        }.`,
        severity: 'success',
      })
    },
    onError: (error) => {
      setSnack({ message: errorMessage(error), severity: 'error' })
    },
  })

  const filteredUsers =
    users.data?.filter((user) => {
      const haystack = `${user.username} ${user.role_display}`.toLowerCase()
      return haystack.includes(query.trim().toLowerCase())
    }) ?? []

  const openMenu = (event: MouseEvent<HTMLElement>, user: User) => {
    setMenu({ anchor: event.currentTarget, user })
  }

  const closeMenu = () => setMenu(null)

  const handleRoleChange = (role: 'AUDITOR' | 'TECHNICIAN') => {
    if (!menu) {
      return
    }
    const target = menu.user
    closeMenu()
    roleMutation.mutate({ id: target.id, role })
  }

  const handleReset = () => {
    if (!menu) {
      return
    }
    const target = menu.user
    closeMenu()
    setResetUser(target)
  }

  const handleDeactivate = () => {
    if (!menu) {
      return
    }
    const target = menu.user
    closeMenu()
    setDeactivateUser(target)
  }

  const handleReactivate = () => {
    if (!menu) {
      return
    }
    const target = menu.user
    closeMenu()
    activeMutation.mutate({ id: target.id, isActive: true })
  }

  const handleCreated = (user: User) => {
    setCreateOpen(false)
    invalidate()
    setSnack({
      message: `User ${user.username} was created with the ${user.role_display.toLowerCase()} role.`,
      severity: 'success',
    })
  }

  const handleResetDone = (message: string) => {
    setResetUser(null)
    setSnack({ message, severity: 'success' })
  }

  const handleDeactivated = (user: User) => {
    setDeactivateUser(null)
    invalidate()
    setSnack({
      message: `${user.username} was deactivated.`,
      severity: 'success',
    })
  }

  const actionsButton = (user: User) => (
    <IconButton
      aria-label={`Actions for ${user.username}`}
      onClick={(event) => openMenu(event, user)}
    >
      <MoreVertIcon />
    </IconButton>
  )

  return (
    <>
      <PageHeader
        title="User administration"
        subtitle="Create users, assign auditor or technician roles, reset passwords and manage access."
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setCreateOpen(true)}
          >
            Create user
          </Button>
        }
      />

      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
        >
          <TextField
            size="small"
            label="Search users"
            placeholder="Username or role"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            sx={{ maxWidth: 360, width: '100%' }}
          />
          <Typography variant="caption" color="text.secondary">
            {filteredUsers.length} of {users.data?.length ?? 0} accounts
          </Typography>
        </Stack>
      </Paper>

      {users.isPending && <Skeleton variant="rounded" height={280} />}

      {users.isError && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void users.refetch()}>
              Retry
            </Button>
          }
        >
          <AlertTitle>Could not load users</AlertTitle>
          {errorMessage(users.error)}
        </Alert>
      )}

      {users.data && filteredUsers.length === 0 && (
        <Paper
          elevation={0}
          sx={{ p: 4, border: '1px solid', borderColor: 'divider' }}
        >
          <Typography color="text.secondary">
            No user accounts match your search.
          </Typography>
        </Paper>
      )}

      {users.data && filteredUsers.length > 0 && isMobile && (
        <Stack spacing={1.5}>
          {filteredUsers.map((user) => (
            <Paper
              key={user.id}
              elevation={0}
              sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}
            >
              <Stack
                direction="row"
                sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
              >
                <Box>
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ alignItems: 'center', flexWrap: 'wrap' }}
                  >
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                      {user.username}
                    </Typography>
                    {user.id === currentUser?.id && (
                      <Chip size="small" label="You" variant="outlined" />
                    )}
                  </Stack>
                  <Stack
                    direction="row"
                    spacing={1}
                    sx={{ mt: 1, flexWrap: 'wrap' }}
                  >
                    <RoleChip role={user.role} label={user.role_display} />
                    <StatusChip active={user.is_active} />
                  </Stack>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', mt: 1 }}
                  >
                    Last login:{' '}
                    {user.last_login
                      ? formatDateTime(user.last_login)
                      : 'Never'}
                  </Typography>
                </Box>
                {actionsButton(user)}
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}

      {users.data && filteredUsers.length > 0 && !isMobile && (
        <Paper
          elevation={0}
          sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}
        >
          <TableContainer>
            <Table sx={{ minWidth: 640 }}>
              <TableHead>
                <TableRow>
                  <TableCell>User</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Last login</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id} hover>
                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: 'center', flexWrap: 'wrap' }}
                      >
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {user.username}
                        </Typography>
                        {user.id === currentUser?.id && (
                          <Chip size="small" label="You" variant="outlined" />
                        )}
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <RoleChip role={user.role} label={user.role_display} />
                    </TableCell>
                    <TableCell>
                      <StatusChip active={user.is_active} />
                    </TableCell>
                    <TableCell>
                      {user.last_login
                        ? formatDateTime(user.last_login)
                        : 'Never'}
                    </TableCell>
                    <TableCell align="right">{actionsButton(user)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      <Menu
        anchorEl={menu?.anchor ?? null}
        open={Boolean(menu)}
        onClose={closeMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {menu?.user.role !== 'ADMIN' &&
          menu?.user.role !== 'AUDITOR' && (
            <MenuItem onClick={() => handleRoleChange('AUDITOR')}>
              Make auditor
            </MenuItem>
          )}
        {menu?.user.role !== 'ADMIN' &&
          menu?.user.role !== 'TECHNICIAN' && (
            <MenuItem onClick={() => handleRoleChange('TECHNICIAN')}>
              Make technician
            </MenuItem>
          )}
        <MenuItem onClick={handleReset}>Reset password</MenuItem>
        {menu && menu.user.id !== currentUser?.id && (
          <>
            {menu.user.is_active ? (
              <MenuItem
                onClick={handleDeactivate}
                sx={{ color: 'error.main' }}
              >
                Deactivate access
              </MenuItem>
            ) : (
              <MenuItem onClick={handleReactivate}>
                Reactivate access
              </MenuItem>
            )}
          </>
        )}
      </Menu>

      {createOpen && (
        <CreateUserDialog
          onClose={() => setCreateOpen(false)}
          onCreated={handleCreated}
        />
      )}

      {resetUser && (
        <ResetPasswordDialog
          user={resetUser}
          onClose={() => setResetUser(null)}
          onReset={handleResetDone}
        />
      )}

      {deactivateUser && (
        <DeactivateUserDialog
          user={deactivateUser}
          onClose={() => setDeactivateUser(null)}
          onDeactivated={handleDeactivated}
        />
      )}

      <Snackbar
        open={snack !== null}
        autoHideDuration={5_000}
        onClose={() => setSnack(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snack?.severity ?? 'success'}
          variant="filled"
          onClose={() => setSnack(null)}
        >
          {snack?.message}
        </Alert>
      </Snackbar>
    </>
  )
}
