import { AppBar, Box, Button, Toolbar, Typography } from '@mui/material'
import DevicesRounded from '@mui/icons-material/DevicesRounded'
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined'
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined'

export type NavbarTab = 'registry' | 'knowledge'

type NavbarProps = {
  activeTab: NavbarTab
  onTabChange: (tab: NavbarTab) => void
}

const tabs = [
  { key: 'registry', label: 'ทะเบียนอุปกรณ์', icon: Inventory2Outlined },
  { key: 'knowledge', label: 'บล็อกความรู้การซ่อม', icon: MenuBookOutlined },
] as const

export default function Navbar({ activeTab, onTabChange }: NavbarProps) {
  return (
    <AppBar position="sticky" elevation={0} color="inherit" className="topbar">
      <Toolbar className="topbar-inner" sx={{ flexWrap: 'wrap', py: 1, gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 3, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
            <Box className="brand-mark" sx={{ display: 'grid', placeItems: 'center', borderRadius: 1, flexShrink: 0 }}>
              <DevicesRounded />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography component="h1" variant="h6" className="brand-title">MedTrack IT</Typography>
              <Typography variant="body2" className="brand-subtitle">ระบบติดตามอุปกรณ์และคลังความรู้การซ่อม</Typography>
            </Box>
          </Box>
          <Box component="nav" aria-label="เมนูหลัก" sx={{
            display: 'flex', flexWrap: 'wrap', gap: 0.5, p: 0.5, borderRadius: 1, bgcolor: '#f5f3f3',
          }}>
            {tabs.map(({ key, label, icon: Icon }) => (
              <Button key={key} type="button" aria-current={activeTab === key ? 'page' : undefined}
                onClick={() => onTabChange(key)}
                startIcon={<Icon sx={{ fontSize: '16px !important' }} />}
                sx={{
                  px: 2, py: 0.75, minWidth: 0, borderRadius: 1, fontSize: 12, fontWeight: 500,
                  color: activeTab === key ? '#fff' : '#5b403d',
                  bgcolor: activeTab === key ? '#93000b' : 'transparent',
                  '&:hover': { bgcolor: activeTab === key ? '#b91c1c' : '#e9e8e7' },
                  '&.Mui-focusVisible': { outline: '2px solid #93000b', outlineOffset: 2 },
                }}>
                {label}
              </Button>
            ))}
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  )
}
