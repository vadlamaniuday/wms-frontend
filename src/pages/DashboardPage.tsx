import type { ReactNode } from 'react'
import {
  Alert,
  AlertTitle,
  Box,
  Chip,
  LinearProgress,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import InsightsIcon from '@mui/icons-material/Insights'
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { errorMessage } from '../api/client'
import { PageHeader } from '../components/PageHeader'
import {
  useDashboardHistory,
  useDashboardSummary,
} from '../hooks/useDashboard'
import type { Movement, Pallet } from '../types'
import {
  formatDateTime,
  formatNumber,
  formatShortDate,
} from '../utils/format'

function StatCard({
  label,
  value,
  helper,
  icon,
}: {
  label: string
  value: string
  helper: string
  icon: ReactNode
}) {
  return (
    <Paper
      elevation={0}
      sx={{ p: 2.5, border: '1px solid', borderColor: 'divider', height: '100%' }}
    >
      <Stack
        direction="row"
        spacing={1.5}
        sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
      >
        <Box>
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
          <Typography variant="h4" component="p" sx={{ mt: 0.5 }}>
            {value}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {helper}
          </Typography>
        </Box>
        <Box
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2,
            display: 'grid',
            placeItems: 'center',
            bgcolor: 'action.hover',
            color: 'primary.main',
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
      </Stack>
    </Paper>
  )
}

function RetryAlert({
  title,
  message,
  onRetry,
}: {
  title: string
  message: string
  onRetry: () => void
}) {
  return (
    <Alert
      severity="error"
      action={
        <Box
          component="button"
          type="button"
          onClick={onRetry}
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
      <AlertTitle>{title}</AlertTitle>
      {message}
    </Alert>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <Stack
      direction="row"
      sx={{ justifyContent: 'space-between', gap: 2, py: 0.5 }}
    >
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right' }}>
        {value}
      </Typography>
    </Stack>
  )
}

function OldestPalletCard({ pallet }: { pallet: Pallet | null }) {
  return (
    <Paper
      elevation={0}
      sx={{ p: 2.5, border: '1px solid', borderColor: 'divider', height: '100%' }}
    >
      <Typography variant="h6" component="h2" sx={{ mb: 1.5 }}>
        Oldest pallet in storage
      </Typography>
      {pallet ? (
        <>
          <InfoRow label="Pallet number" value={pallet.pallet_number} />
          <InfoRow label="Item" value={pallet.item_name} />
          <InfoRow label="Location" value={pallet.location ?? '—'} />
          <InfoRow label="Quantity" value={formatNumber(pallet.quantity)} />
          <InfoRow label="Loaded at" value={formatDateTime(pallet.loaded_at)} />
        </>
      ) : (
        <Typography color="text.secondary">
          No pallets are currently in storage.
        </Typography>
      )}
    </Paper>
  )
}

function RecentMovementsTable({ movements }: { movements: Movement[] }) {
  if (movements.length === 0) {
    return (
      <Typography color="text.secondary">
        No load or unload operations have been recorded yet.
      </Typography>
    )
  }

  return (
    <TableContainer>
      <Table size="small" sx={{ minWidth: 680 }}>
        <TableHead>
          <TableRow>
            <TableCell>Operation</TableCell>
            <TableCell>Pallet</TableCell>
            <TableCell>Item</TableCell>
            <TableCell>Route</TableCell>
            <TableCell>User</TableCell>
            <TableCell>When</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {movements.map((movement) => (
            <TableRow key={movement.id}>
              <TableCell>
                <Chip
                  size="small"
                  label={movement.kind_display}
                  color={movement.kind === 'LOAD' ? 'success' : 'warning'}
                  variant="outlined"
                />
              </TableCell>
              <TableCell>{movement.pallet_number}</TableCell>
              <TableCell>{movement.item_name}</TableCell>
              <TableCell>
                {movement.from_location} → {movement.to_location}
              </TableCell>
              <TableCell>{movement.actor ?? '—'}</TableCell>
              <TableCell>{formatDateTime(movement.created_at)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export function DashboardPage() {
  const summary = useDashboardSummary()
  const history = useDashboardHistory(7)

  const chartData =
    history.data?.points.map((point) => ({
      label: formatShortDate(point.date),
      occupied: point.occupied,
      free: point.free,
    })) ?? []

  return (
    <>
      <PageHeader
        title="Auditor dashboard"
        subtitle="Current occupancy, capacity and end-of-day history for the last seven days."
        action={<Chip label="Read-only view" color="primary" variant="outlined" />}
      />

      {summary.isPending && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 2,
          }}
        >
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} variant="rounded" height={130} />
          ))}
        </Box>
      )}

      {summary.isError && (
        <RetryAlert
          title="Could not load dashboard statistics"
          message={errorMessage(summary.error)}
          onRetry={() => void summary.refetch()}
        />
      )}

      {summary.data && (
        <>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 2,
            }}
          >
            <StatCard
              label="Occupied locations"
              value={String(summary.data.occupied)}
              helper={`of ${summary.data.storage_locations} storage locations`}
              icon={<Inventory2OutlinedIcon />}
            />
            <StatCard
              label="Free locations"
              value={String(summary.data.free)}
              helper="available for loading"
              icon={<CheckCircleOutlinedIcon />}
            />
            <StatCard
              label="Utilisation"
              value={`${summary.data.utilization_percent}%`}
              helper={`${summary.data.total_pallets} pallets in stock`}
              icon={<InsightsIcon />}
            />
            <StatCard
              label="Units in stock"
              value={formatNumber(summary.data.total_units)}
              helper="sum of pallet quantities"
              icon={<AssessmentOutlinedIcon />}
            />
          </Box>

          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 2.5 },
              mt: 2,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              sx={{
                justifyContent: 'space-between',
                alignItems: { sm: 'center' },
                mb: 2,
              }}
            >
              <Box>
                <Typography variant="h6" component="h2">
                  Occupancy and free capacity
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Last seven days
                </Typography>
              </Box>
              <Chip
                size="small"
                label="Past: end-of-day snapshots · Today: live"
                variant="outlined"
              />
            </Stack>

            {history.isPending && <Skeleton variant="rounded" height={320} />}
            {history.isError && (
              <RetryAlert
                title="Could not load occupancy history"
                message={errorMessage(history.error)}
                onRetry={() => void history.refetch()}
              />
            )}
            {history.data && (
              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                    <YAxis
                      domain={[0, 24]}
                      allowDecimals={false}
                      width={32}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="occupied"
                      name="Occupied"
                      stroke="#c62828"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                      connectNulls={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="free"
                      name="Free capacity"
                      stroke="#2e7d32"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                      connectNulls={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            )}
            <Typography variant="caption" color="text.secondary">
              A daily value is the number of storage locations holding a pallet
              at 23:59 UTC. Today uses the live warehouse state; earlier points
              use recorded snapshots.
            </Typography>
          </Paper>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: '1.4fr 1fr' },
              gap: 2,
              mt: 2,
            }}
          >
            <Paper
              elevation={0}
              sx={{ p: 2.5, border: '1px solid', borderColor: 'divider' }}
            >
              <Typography variant="h6" component="h2" sx={{ mb: 1.5 }}>
                Occupancy by row
              </Typography>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Row</TableCell>
                      <TableCell align="right">Storage</TableCell>
                      <TableCell align="right">Occupied</TableCell>
                      <TableCell align="right">Free</TableCell>
                      <TableCell sx={{ width: 120 }}>Utilisation</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {summary.data.row_breakdown.map((row) => (
                      <TableRow key={row.row}>
                        <TableCell>Row {row.row}</TableCell>
                        <TableCell align="right">
                          {row.storage_locations}
                        </TableCell>
                        <TableCell align="right">{row.occupied}</TableCell>
                        <TableCell align="right">{row.free}</TableCell>
                        <TableCell>
                          <LinearProgress
                            variant="determinate"
                            value={
                              row.storage_locations
                                ? (row.occupied / row.storage_locations) * 100
                                : 0
                            }
                            sx={{ height: 8, borderRadius: 4 }}
                            aria-label={`Row ${row.row} utilisation`}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>

            <OldestPalletCard pallet={summary.data.oldest_pallet} />
          </Box>

          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              mt: 2,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="h6" component="h2" sx={{ mb: 1.5 }}>
              Recent operations
            </Typography>
            <RecentMovementsTable movements={summary.data.recent_movements} />
          </Paper>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', mt: 2 }}
          >
            Statistics generated {formatDateTime(summary.data.generated_at)}.
            Dashboard data refreshes every 10 seconds.
          </Typography>
        </>
      )}
    </>
  )
}
