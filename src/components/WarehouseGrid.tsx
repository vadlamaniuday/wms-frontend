import { Box, Typography } from '@mui/material'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'

import type { WarehouseLocation } from '../types'

const STATUS_STYLE = {
  free: {
    label: 'Free',
    background: '#e8f5e9',
    border: '#2e7d32',
    color: '#1b5e20',
    Icon: CheckCircleOutlinedIcon,
  },
  occupied: {
    label: 'Occupied',
    background: '#ffebee',
    border: '#c62828',
    color: '#8e1b1b',
    Icon: Inventory2OutlinedIcon,
  },
  transfer: {
    label: 'Transfer',
    background: '#e3f2fd',
    border: '#1565c0',
    color: '#0d47a1',
    Icon: SwapHorizIcon,
  },
} as const

interface WarehouseGridProps {
  locations: WarehouseLocation[]
  selectedCode: string | null
  onSelect: (location: WarehouseLocation) => void
}

export function WarehouseGrid({
  locations,
  selectedCode,
  onSelect,
}: WarehouseGridProps) {
  const byCode = new Map(locations.map((location) => [location.code, location]))
  const cells = [1, 2, 3, 4, 5].flatMap((row) =>
    ['A', 'B', 'C', 'D', 'E'].map((column) => byCode.get(`${column}${row}`)),
  )

  return (
    <Box
      role="group"
      aria-label="Warehouse map"
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
        gap: { xs: 0.75, sm: 1.5 },
      }}
    >
      {cells.map((location, index) => {
        if (!location) {
          return (
            <Box
              key={`missing-${index}`}
              sx={{ aspectRatio: '1 / 1', borderRadius: 2, bgcolor: 'grey.100' }}
            />
          )
        }

        const style = STATUS_STYLE[location.status]
        const selected = selectedCode === location.code
        const Icon = style.Icon
        const palletLabel = location.pallet
          ? `, pallet ${location.pallet.pallet_number}`
          : ''

        return (
          <Box
            key={location.code}
            component="button"
            type="button"
            onClick={() => onSelect(location)}
            aria-label={`${location.code}, ${style.label}${palletLabel}`}
            aria-pressed={selected}
            sx={{
              appearance: 'none',
              font: 'inherit',
              width: '100%',
              aspectRatio: '1 / 1',
              p: { xs: 0.5, sm: 1 },
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 0.25,
              borderRadius: 2,
              border: '2px solid',
              borderColor: style.border,
              bgcolor: style.background,
              color: style.color,
              cursor: 'pointer',
              transition: 'transform 120ms ease, box-shadow 120ms ease',
              boxShadow: selected ? '0 0 0 3px #e36414 inset' : 'none',
              '&:hover': {
                transform: 'translateY(-1px)',
                boxShadow: selected
                  ? '0 0 0 3px #e36414 inset, 0 6px 14px rgba(21, 39, 46, 0.18)'
                  : '0 6px 14px rgba(21, 39, 46, 0.18)',
              },
              '&:focus-visible': {
                outline: '3px solid',
                outlineColor: 'secondary.main',
                outlineOffset: 2,
              },
            }}
          >
            <Box sx={{ display: { xs: 'none', sm: 'flex' } }}>
              <Icon fontSize="small" />
            </Box>
            <Typography
              component="span"
              sx={{
                fontWeight: 800,
                fontSize: { xs: '0.85rem', sm: '1.05rem' },
                lineHeight: 1,
              }}
            >
              {location.code}
            </Typography>
            <Typography
              component="span"
              sx={{
                fontSize: { xs: '0.5rem', sm: '0.65rem' },
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.03em',
                lineHeight: 1.1,
              }}
            >
              {style.label}
            </Typography>
            {location.pallet && (
              <Typography
                component="span"
                noWrap
                sx={{
                  display: { xs: 'none', sm: 'block' },
                  maxWidth: '100%',
                  fontSize: '0.55rem',
                  opacity: 0.85,
                }}
              >
                {location.pallet.pallet_number}
              </Typography>
            )}
          </Box>
        )
      })}
    </Box>
  )
}
