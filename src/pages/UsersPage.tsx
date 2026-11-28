import { Paper, Typography } from '@mui/material'

import { PageHeader } from '../components/PageHeader'

export function UsersPage() {
  return (
    <>
      <PageHeader
        title="User administration"
        subtitle="Create users, assign roles and manage access."
      />
      <Paper
        elevation={0}
        sx={{ p: 4, border: '1px solid', borderColor: 'divider' }}
      >
        <Typography color="text.secondary">
          User administration is coming in a later phase.
        </Typography>
      </Paper>
    </>
  )
}
