import {
  Alert,
  AlertTitle,
  Box,
  Chip,
  Divider,
  LinearProgress,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import LocalShippingIcon from '@mui/icons-material/LocalShipping'
import BatteryChargingFullIcon from '@mui/icons-material/BatteryChargingFull'

import { errorMessage } from '../api/client'
import { PageHeader } from '../components/PageHeader'
import { useShuttle } from '../hooks/useDashboard'
import { formatDateTime } from '../utils/format'

const STATUS_COLOR = {
  IDLE: 'success',
  MOVING: 'info',
  CHARGING: 'warning',
  MAINTENANCE: 'error',
} as const

function batteryColor(value: number): 'success' | 'warning' | 'error' {
  if (value >= 60) {
    return 'success'
  }
  if (value >= 30) {
    return 'warning'
  }
  return 'error'
}

export function ShuttlePage() {
  const shuttle = useShuttle()

  return (
    <>
      <PageHeader
        title="Shuttle status"
        subtitle="Database-backed state of the warehouse shuttle, visible to every role."
      />

      {shuttle.isPending && (
        <Skeleton variant="rounded" height={260} sx={{ borderRadius: 3 }} />
      )}

      {shuttle.isError && (
        <Alert
          severity="error"
          action={
            <Box
              component="button"
              type="button"
              onClick={() => void shuttle.refetch()}
              sx={{
                border: 0,
                background: 'transparent',
                color: 'inherit',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Retry
            </Box>
          }
        >
          <AlertTitle>Could not load the shuttle</AlertTitle>
          {errorMessage(shuttle.error)}
        </Alert>
      )}

      {shuttle.data && (
        <>
          <Paper
            elevation={0}
            sx={{ p: { xs: 2.5, sm: 3 }, border: '1px solid', borderColor: 'divider' }}
          >
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={3}
              sx={{ justifyContent: 'space-between', alignItems: { md: 'center' } }}
            >
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                <Box
                  sx={{
                    width: 62,
                    height: 62,
                    borderRadius: 3,
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    flexShrink: 0,
                  }}
                >
                  <LocalShippingIcon fontSize="large" />
                </Box>
                <Box>
                  <Typography variant="overline" color="text.secondary">
                    Shuttle identifier
                  </Typography>
                  <Typography variant="h4" component="h2" sx={{ lineHeight: 1.1 }}>
                    {shuttle.data.identifier}
                  </Typography>
                  <Chip
                    size="small"
                    sx={{ mt: 1 }}
                    label={shuttle.data.status_display}
                    color={STATUS_COLOR[shuttle.data.status]}
                  />
                </Box>
              </Stack>

              <Box sx={{ width: { xs: '100%', md: 280 } }}>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'center', mb: 1 }}
                >
                  <BatteryChargingFullIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    Battery
                  </Typography>
                  <Box sx={{ flexGrow: 1 }} />
                  <Typography variant="subtitle2">
                    {shuttle.data.battery_percent}%
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={shuttle.data.battery_percent}
                  color={batteryColor(shuttle.data.battery_percent)}
                  sx={{ height: 10, borderRadius: 5 }}
                  aria-label={`Battery ${shuttle.data.battery_percent} percent`}
                />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', mt: 1 }}
                >
                  Last updated {formatDateTime(shuttle.data.updated_at)}
                </Typography>
              </Box>
            </Stack>

            <Divider sx={{ my: 3 }} />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                gap: 2,
              }}
            >
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Status
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {shuttle.data.status_display}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Battery level
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  {shuttle.data.battery_percent}%
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Warehouse state
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 600 }}>
                  Operations complete immediately
                </Typography>
              </Box>
            </Box>
          </Paper>

          <Alert severity="info" sx={{ mt: 2 }}>
            Shuttle status, battery simulation and hardware communication are
            read-only in this assessment. The values shown come from the
            database and are seeded reproducibly.
          </Alert>
        </>
      )}
    </>
  )
}
