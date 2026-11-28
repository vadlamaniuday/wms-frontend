import { Button, Paper, Typography } from '@mui/material'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import { useNavigate } from 'react-router-dom'

export function AccessDeniedPage() {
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
      <LockOutlinedIcon color="error" sx={{ fontSize: 48 }} />
      <Typography variant="h5" component="h1" sx={{ mt: 1 }}>
        Access denied
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
        Your role does not have permission to view this page.
      </Typography>
      <Button variant="contained" onClick={() => navigate('/')}>
        Back to warehouse
      </Button>
    </Paper>
  )
}
