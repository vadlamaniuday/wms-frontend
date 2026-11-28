import { useCallback, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import RefreshIcon from '@mui/icons-material/Refresh'

import { errorMessage } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { LoadDialog } from '../components/LoadDialog'
import { PageHeader } from '../components/PageHeader'
import { PalletDrawer } from '../components/PalletDrawer'
import { UnloadDialog } from '../components/UnloadDialog'
import { WarehouseGrid } from '../components/WarehouseGrid'
import { WarehouseLegend } from '../components/WarehouseLegend'
import { useWarehouse } from '../hooks/useWarehouse'
import type { WarehouseLocation } from '../types'
import { formatClock } from '../utils/format'

interface SnackMessage {
  message: string
  severity: 'success' | 'error'
}

export function WarehousePage() {
  const { user } = useAuth()
  const warehouse = useWarehouse()
  const queryClient = useQueryClient()
  const [selectedCode, setSelectedCode] = useState<string | null>(null)
  const [loadDialog, setLoadDialog] = useState<{
    open: boolean
    destination?: string
  }>({ open: false })
  const [unloadLocation, setUnloadLocation] =
    useState<WarehouseLocation | null>(null)
  const [snack, setSnack] = useState<SnackMessage | null>(null)

  const canOperate =
    user?.role === 'ADMIN' || user?.role === 'TECHNICIAN'

  const refresh = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ['warehouse'] })
    void queryClient.invalidateQueries({ queryKey: ['pallet'] })
  }, [queryClient])

  const data = warehouse.data
  const selectedLocation =
    data?.locations.find((location) => location.code === selectedCode) ?? null
  const freeLocations =
    data?.locations.filter((location) => location.status === 'free') ?? []

  const handleLoaded = (message: string) => {
    setLoadDialog({ open: false })
    setSelectedCode(null)
    setSnack({ message, severity: 'success' })
    refresh()
  }

  const handleUnloaded = (message: string) => {
    setUnloadLocation(null)
    setSelectedCode(null)
    setSnack({ message, severity: 'success' })
    refresh()
  }

  return (
    <>
      <PageHeader
        title="Warehouse floor"
        subtitle="Select a location to inspect its pallet. The map refreshes every 3 seconds."
        action={
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Tooltip title="Refresh now">
              <span>
                <IconButton
                  aria-label="Refresh warehouse"
                  onClick={() => void warehouse.refetch()}
                  disabled={warehouse.isFetching}
                >
                  <RefreshIcon />
                </IconButton>
              </span>
            </Tooltip>
            {canOperate && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setLoadDialog({ open: true })}
                disabled={!data || freeLocations.length === 0}
              >
                Load pallet
              </Button>
            )}
          </Stack>
        }
      />

      {warehouse.isPending && (
        <Skeleton variant="rounded" height={420} sx={{ borderRadius: 3 }} />
      )}

      {warehouse.isError && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => void warehouse.refetch()}
            >
              Retry
            </Button>
          }
        >
          <AlertTitle>Could not load the warehouse</AlertTitle>
          {errorMessage(warehouse.error)}
        </Alert>
      )}

      {data && (
        <>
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
              spacing={1.5}
              sx={{
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', sm: 'center' },
              }}
            >
              <Stack
                direction="row"
                useFlexGap
                spacing={1}
                sx={{ flexWrap: 'wrap' }}
              >
                <Chip
                  label={`${data.totals.occupied} occupied`}
                  color="error"
                  variant="outlined"
                />
                <Chip
                  label={`${data.totals.free} free`}
                  color="success"
                  variant="outlined"
                />
                <Chip
                  label={`${data.totals.storage_locations} storage locations`}
                  variant="outlined"
                />
              </Stack>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                {warehouse.isFetching && (
                  <CircularProgress size={14} aria-label="Refreshing" />
                )}
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    bgcolor: 'success.main',
                  }}
                />
                <Typography variant="caption" color="text.secondary">
                  Live · updated {formatClock(warehouse.dataUpdatedAt)}
                </Typography>
              </Stack>
            </Stack>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              p: { xs: 1.5, sm: 2.5 },
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Stack
              direction="row"
              sx={{
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 2,
                mb: 2,
              }}
            >
              <Typography variant="h6" component="h2">
                Floor map
              </Typography>
              <Typography variant="caption" color="text.secondary">
                A1 is the transfer point
              </Typography>
            </Stack>

            <WarehouseGrid
              locations={data.locations}
              selectedCode={selectedCode}
              onSelect={(location) => setSelectedCode(location.code)}
            />

            <Divider sx={{ my: 2 }} />
            <WarehouseLegend />
          </Paper>
        </>
      )}

      <PalletDrawer
        location={selectedLocation}
        canOperate={canOperate}
        onClose={() => setSelectedCode(null)}
        onLoad={(destination) => setLoadDialog({ open: true, destination })}
        onUnload={(location) => setUnloadLocation(location)}
      />

      {loadDialog.open && (
        <LoadDialog
          freeLocations={freeLocations}
          initialDestination={loadDialog.destination}
          onClose={() => setLoadDialog({ open: false })}
          onLoaded={handleLoaded}
          onConflict={refresh}
        />
      )}

      {unloadLocation && (
        <UnloadDialog
          location={unloadLocation}
          onClose={() => setUnloadLocation(null)}
          onUnloaded={handleUnloaded}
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
