import { Box, Stack, Typography } from '@mui/material'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import SwapHorizIcon from '@mui/icons-material/SwapHoriz'

const ITEMS = [
  {
    label: 'Free storage location',
    background: '#e8f5e9',
    border: '#2e7d32',
    color: '#1b5e20',
    Icon: CheckCircleOutlinedIcon,
  },
  {
    label: 'Occupied storage location',
    background: '#ffebee',
    border: '#c62828',
    color: '#8e1b1b',
    Icon: Inventory2OutlinedIcon,
  },
  {
    label: 'A1 transfer point',
    background: '#e3f2fd',
    border: '#1565c0',
    color: '#0d47a1',
    Icon: SwapHorizIcon,
  },
] as const

export function WarehouseLegend() {
  return (
    <Stack
      direction="row"
      useFlexGap
      spacing={1.5}
      aria-label="Map legend"
      sx={{ flexWrap: 'wrap' }}
    >
      {ITEMS.map((item) => {
        const Icon = item.Icon
        return (
          <Stack
            key={item.label}
            direction="row"
            spacing={0.75}
            sx={{ alignItems: 'center' }}
          >
            <Box
              sx={{
                width: 26,
                height: 26,
                borderRadius: 1,
                display: 'grid',
                placeItems: 'center',
                bgcolor: item.background,
                border: '2px solid',
                borderColor: item.border,
                color: item.color,
              }}
            >
              <Icon sx={{ fontSize: 16 }} />
            </Box>
            <Typography variant="body2" color="text.secondary">
              {item.label}
            </Typography>
          </Stack>
        )
      })}
    </Stack>
  )
}
