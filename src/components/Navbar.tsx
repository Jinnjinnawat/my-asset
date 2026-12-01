import { AppBar, Avatar, Box, Button, Toolbar, Typography } from '@mui/material'
import AddRounded from '@mui/icons-material/AddRounded'
import DevicesRounded from '@mui/icons-material/DevicesRounded'

type NavbarProps = {
  onAddEquipment: () => void
}

export default function Navbar({ onAddEquipment }: NavbarProps) {
  return (
    <AppBar position="sticky" elevation={0} color="inherit" className="topbar">
      <Toolbar className="topbar-inner">
        <Box sx={{ display: 'flex', flexDirection: 'row', gap: 1.5, alignItems: 'center', minWidth: 0 }}>
          <Avatar variant="rounded" className="brand-mark"><DevicesRounded /></Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6" className="brand-title">MedTrack IT</Typography>
            <Typography variant="body2" className="brand-subtitle">ระบบติดตามตำแหน่งอุปกรณ์ภายในโรงพยาบาล</Typography>
          </Box>
        </Box>
        <Button variant="contained" startIcon={<AddRounded />} onClick={onAddEquipment} className="add-button">
          เพิ่มอุปกรณ์ใหม่
        </Button>
      </Toolbar>
    </AppBar>
  )
}
