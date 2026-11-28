import { Suspense, useState } from 'react'
import type { MouseEvent } from 'react'
import { useLocation, useNavigate, Outlet } from 'react-router-dom'
import {
  AppBar,
  Avatar,
  Box,
  Chip,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
  useTheme,
} from '@mui/material'
import MenuIcon from '@mui/icons-material/Menu'
import WarehouseIcon from '@mui/icons-material/Warehouse'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import InsightsIcon from '@mui/icons-material/Insights'
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts'
import LogoutIcon from '@mui/icons-material/Logout'

import { useAuth } from '../auth/useAuth'
import { FullPageLoader } from './FullPageLoader'
import type { Role } from '../types'

const DRAWER_WIDTH = 248

interface NavItem {
  label: string
  to: string
  icon: typeof WarehouseIcon
  roles?: Role[]
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Warehouse', to: '/', icon: WarehouseIcon },
  { label: 'Shuttle', to: '/shuttle', icon: LocalShippingIcon },
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: InsightsIcon,
    roles: ['ADMIN', 'AUDITOR'],
  },
  {
    label: 'Users',
    to: '/users',
    icon: ManageAccountsIcon,
    roles: ['ADMIN'],
  },
]

const ROLE_COLOR: Record<Role, 'primary' | 'secondary' | 'default'> = {
  ADMIN: 'secondary',
  AUDITOR: 'primary',
  TECHNICIAN: 'default',
}

export function AppLayout() {
  const theme = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)

  if (!user) {
    return null
  }

  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(user.role),
  )

  const goTo = (path: string) => {
    navigate(path)
    setMobileOpen(false)
  }

  const handleUserMenu = (event: MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget)
  }

  const handleSignOut = async () => {
    setMenuAnchor(null)
    await logout()
    navigate('/login', { replace: true })
  }

  const navigation = (
    <>
      <Box
        sx={{
          px: 2.5,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2,
            display: 'grid',
            placeItems: 'center',
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
          }}
        >
          <WarehouseIcon fontSize="small" />
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
            WMS
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Warehouse control
          </Typography>
        </Box>
      </Box>
      <Divider />
      <List sx={{ px: 1, py: 1.5 }}>
        {visibleItems.map((item) => {
          const Icon = item.icon
          return (
            <ListItemButton
              key={item.to}
              component="a"
              href={item.to}
              selected={location.pathname === item.to}
              onClick={(event) => {
                event.preventDefault()
                goTo(item.to)
              }}
              sx={{ borderRadius: 2, mb: 0.5 }}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                <Icon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          )
        })}
      </List>
    </>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <AppBar
        position="fixed"
        sx={{
          zIndex: theme.zIndex.drawer + 1,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ gap: 1 }}>
          <IconButton
            color="inherit"
            edge="start"
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
            sx={{ display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography
            variant="h6"
            component="span"
            sx={{ display: { xs: 'block', md: 'none' }, fontWeight: 800 }}
          >
            WMS
          </Typography>
          <Box sx={{ flexGrow: 1 }} />
          <Chip
            size="small"
            label={user.role_display}
            color={ROLE_COLOR[user.role]}
            variant={user.role === 'TECHNICIAN' ? 'outlined' : 'filled'}
          />
          <IconButton
            onClick={handleUserMenu}
            aria-label="Account menu"
            aria-controls={menuAnchor ? 'account-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={menuAnchor ? 'true' : undefined}
          >
            <Avatar
              sx={{
                width: 34,
                height: 34,
                bgcolor: 'primary.main',
                fontSize: 14,
              }}
            >
              {user.username.slice(0, 2).toUpperCase()}
            </Avatar>
          </IconButton>
        </Toolbar>
      </AppBar>

      <Menu
        id="account-menu"
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle2">{user.username}</Typography>
          <Typography variant="caption" color="text.secondary">
            {user.role_display}
          </Typography>
        </Box>
        <Divider />
        <MenuItem onClick={handleSignOut}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Sign out
        </MenuItem>
      </Menu>

      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
          },
        }}
      >
        <Toolbar />
        {navigation}
      </Drawer>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
          },
        }}
      >
        <Toolbar />
        {navigation}
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
        }}
      >
        <Toolbar />
        <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1400, mx: 'auto' }}>
          <Suspense fallback={<FullPageLoader label="Loading page…" />}>
            <Outlet />
          </Suspense>
        </Box>
      </Box>
    </Box>
  )
}
