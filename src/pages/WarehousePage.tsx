import { Paper, Typography } from '@mui/material'

import { PageHeader } from '../components/PageHeader'

export function WarehousePage() {
  return (
    <>
      <PageHeader
        title="Warehouse floor"
        subtitle="The interactive 5×5 map will appear here."
      />
      <Paper
        elevation={0}
        sx={{ p: 4, border: '1px solid', borderColor: 'divider' }}
      >
        <Typography color="text.secondary">
          Warehouse map, pallet details, load and unload workflows are coming in
          the next implementation phase.
        </Typography>
      </Paper>
    </>
  )
}
