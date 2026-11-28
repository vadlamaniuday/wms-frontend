import type { ReactNode } from 'react'
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close'
import AddIcon from '@mui/icons-material/Add'
import UndoIcon from '@mui/icons-material/Undo'

import { usePallet } from '../hooks/useWarehouse'
import type { WarehouseLocation } from '../types'
import { formatDateTime, formatNumber } from '../utils/format'

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Stack
      direction="row"
      sx={{
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 2,
        py: 0.75,
      }}
    >
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{ fontWeight: 600, textAlign: 'right', wordBreak: 'break-word' }}
      >
        {value}
      </Typography>
    </Stack>
  )
}

const STATUS_CHIP = {
  free: { label: 'Free', color: 'success' },
  occupied: { label: 'Occupied', color: 'error' },
  transfer: { label: 'Transfer point', color: 'info' },
} as const

interface PalletDrawerProps {
  location: WarehouseLocation | null
  canOperate: boolean
  onClose: () => void
  onLoad: (destination: string) => void
  onUnload: (location: WarehouseLocation) => void
}

export function PalletDrawer({
  location,
  canOperate,
  onClose,
  onLoad,
  onUnload,
}: PalletDrawerProps) {
  const palletQuery = usePallet(location?.pallet?.id)

  if (!location) {
    return null
  }

  const chip = STATUS_CHIP[location.status]
  const pallet = palletQuery.data ?? null

  return (
    <Drawer
      anchor="right"
      open
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          width: { xs: '100%', sm: 420 },
          maxWidth: '100%',
          boxSizing: 'border-box',
        },
      }}
    >
      <Box
        role="dialog"
        aria-label={`Location ${location.code} details`}
        sx={{ p: { xs: 2.5, sm: 3 } }}
      >
        <Stack
          direction="row"
          sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
        >
          <Box>
            <Typography variant="overline" color="text.secondary">
              Location details
            </Typography>
            <Typography variant="h4" component="h2" sx={{ lineHeight: 1.1 }}>
              {location.code}
            </Typography>
          </Box>
          <IconButton onClick={onClose} aria-label="Close details">
            <CloseIcon />
          </IconButton>
        </Stack>

        <Stack direction="row" spacing={1} sx={{ mt: 1.5, mb: 2 }}>
          <Chip size="small" label={chip.label} color={chip.color} />
          {!location.is_transfer && (
            <Chip
              size="small"
              variant="outlined"
              label={`Row ${location.row} · Column ${location.column}`}
            />
          )}
        </Stack>

        <Divider />

        {location.status === 'transfer' && (
          <Alert severity="info" sx={{ mt: 2 }}>
            <AlertTitle>Transfer point A1</AlertTitle>
            Pallets enter and leave the warehouse here. A1 is transient and is
            never counted as storage capacity.
          </Alert>
        )}

        {location.status === 'free' && (
          <>
            <Alert severity="success" sx={{ mt: 2 }}>
              <AlertTitle>Free storage location</AlertTitle>
              No pallet is stored at {location.code}.
            </Alert>
            {canOperate && (
              <Button
                variant="contained"
                fullWidth
                startIcon={<AddIcon />}
                sx={{ mt: 2 }}
                onClick={() => onLoad(location.code)}
              >
                Load pallet here
              </Button>
            )}
          </>
        )}

        {location.status === 'occupied' && (
          <>
            <Box sx={{ mt: 2 }}>
              <DetailRow
                label="Pallet number"
                value={location.pallet?.pallet_number ?? '—'}
              />
              <DetailRow
                label="Barcode"
                value={
                  pallet ? (
                    pallet.barcode
                  ) : palletQuery.isPending ? (
                    <Skeleton width={110} />
                  ) : (
                    '—'
                  )
                }
              />
              <DetailRow
                label="Item"
                value={location.pallet?.item_name ?? '—'}
              />
              <DetailRow
                label="Quantity"
                value={
                  location.pallet
                    ? formatNumber(location.pallet.quantity)
                    : '—'
                }
              />
              <DetailRow
                label="Loaded by"
                value={
                  pallet ? (
                    pallet.loaded_by ?? '—'
                  ) : palletQuery.isPending ? (
                    <Skeleton width={80} />
                  ) : (
                    '—'
                  )
                }
              />
              <DetailRow
                label="Loaded at"
                value={formatDateTime(location.pallet?.loaded_at)}
              />
            </Box>

            {palletQuery.isError && (
              <Alert severity="warning" sx={{ mt: 1.5 }}>
                Some pallet details could not be loaded. The map data above is
                still current.
              </Alert>
            )}

            {canOperate && (
              <Button
                variant="contained"
                color="error"
                fullWidth
                startIcon={<UndoIcon />}
                sx={{ mt: 2 }}
                onClick={() => onUnload(location)}
              >
                Unload pallet
              </Button>
            )}
          </>
        )}

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 3 }}>
          The map refreshes automatically every 3 seconds.
        </Typography>
      </Box>
    </Drawer>
  )
}
