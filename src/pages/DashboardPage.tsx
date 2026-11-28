import { Paper, Typography } from '@mui/material'

import { PageHeader } from '../components/PageHeader'

export function DashboardPage() {
  return (
    <>
      <PageHeader
        title="Auditor dashboard"
        subtitle="Occupancy, capacity and seven-day history."
      />
      <Paper
        elevation={0}
        sx={{ p: 4, border: '1px solid', borderColor: 'divider' }}
      >
        <Typography color="text.secondary">
          Dashboard statistics and the occupancy chart are coming in a later
          phase.
        </Typography>
      </Paper>
    </>
  )
}
