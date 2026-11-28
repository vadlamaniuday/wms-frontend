import { Button, Paper, Typography } from '@mui/material'
import { useNavigate } from 'react-router-dom'

export function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <Paper
      elevation={0}
      sx={{
        p: 4,
        border: '1px solid',
        borderColor: 'divider',
        textAlign: 'center',
        maxWidth: 560,
        mx: 'auto',
        mt: 6,
      }}
    >
      <Typography variant="h5" component="h1">
        Page not found
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
        The page you requested does not exist.
      </Typography>
      <Button variant="contained" onClick={() => navigate('/')}>
        Back to warehouse
      </Button>
    </Paper>
  )
}
