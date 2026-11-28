import { Paper, Typography } from '@mui/material'

import { PageHeader } from '../components/PageHeader'

export function ShuttlePage() {
  return (
    <>
      <PageHeader
        title="Shuttle status"
        subtitle="Identifier, status and battery level."
      />
      <Paper
        elevation={0}
        sx={{ p: 4, border: '1px solid', borderColor: 'divider' }}
      >
        <Typography color="text.secondary">
          Shuttle status details are coming in the next implementation phase.
        </Typography>
      </Paper>
    </>
  )
}
