import { useNavigate } from 'react-router'
import { useState, type FormEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from '@mui/material'
import ArrowForwardRounded from '@mui/icons-material/ArrowForwardRounded'
import DevicesRounded from '@mui/icons-material/DevicesRounded'
import Inventory2Outlined from '@mui/icons-material/Inventory2Outlined'
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined'
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined'
import VisibilityOffOutlined from '@mui/icons-material/VisibilityOffOutlined'
import '../../../App.css'

const MOCK_USER = {
  email: 'admin@hospital.go.th',
  password: 'demo1234',
}

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const navigate = useNavigate()
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setNotice('')
    
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('กรุณากรอกอีเมลให้ถูกต้อง')
      document.getElementById('login-email')?.focus()
      return
    }
    if (!password) {
      setError('กรุณากรอกรหัสผ่าน')
      document.getElementById('login-password')?.focus()
      return
    }
    if (email.trim().toLowerCase() !== MOCK_USER.email || password !== MOCK_USER.password) {
      setError('อีเมลหรือรหัสผ่านไม่ถูกต้อง (บัญชีทดลอง: admin@hospital.go.th / demo1234)')
      return
    }

    if (remember) {
      localStorage.setItem('mock-auth-user', MOCK_USER.email)
      sessionStorage.removeItem('mock-auth-user')
    } else {
      localStorage.removeItem('mock-auth-user')
      sessionStorage.setItem('mock-auth-user', MOCK_USER.email)
    }
    navigate('/home')
  }

  return (
    <Box className="login-page">
      <Box className="login-frame">
        <Box component="header" className="login-brand">
          <Box className="login-brand-mark"><DevicesRounded /></Box>
          <Box>
            <Typography className="login-brand-name">MedTrack IT</Typography>
            <Typography className="login-brand-caption">ระบบติดตามอุปกรณ์โรงพยาบาล</Typography>
          </Box>
        </Box>

        <Box className="login-layout">
          <Box className="login-story">
            <Box className="login-story-copy">
              <Typography className="login-eyebrow">HOSPITAL IT ASSET REGISTER</Typography>
              <Typography component="h1" className="login-title">อุปกรณ์ทุกชิ้น<br />อยู่ในตำแหน่งที่ควร</Typography>
              <Typography className="login-description">
                ติดตามทะเบียนและตำแหน่งครุภัณฑ์ IT ภายในโรงพยาบาลได้จากที่เดียว
              </Typography>
            </Box>

            <Box className="login-map" aria-hidden="true">
              <Box className="map-grid" />
              <Box className="map-route route-one" />
              <Box className="map-route route-two" />
              <Box className="map-node node-one"><Inventory2Outlined /></Box>
              <Box className="map-node node-two"><LocationOnOutlined /></Box>
              <Box className="map-node node-three"><DevicesRounded /></Box>
              <Box className="map-label label-one">คลังอุปกรณ์</Box>
              <Box className="map-label label-two">อาคารผู้ป่วย</Box>
              <Box className="map-label label-three">ห้อง IT</Box>
              <Box className="map-coordinate">ASSET NETWORK <span>•</span> BKK / 01</Box>
            </Box>

            <Box className="login-story-foot">
              <Box className="status-indicator" />
              <Typography>พื้นที่ทำงานสำหรับเจ้าหน้าที่</Typography>
              <Typography className="login-version">INTERNAL SYSTEM</Typography>
            </Box>
          </Box>

          <Paper component="section" variant="outlined" className="login-card" aria-labelledby="login-heading">
            <Box className="login-card-heading">
              <Typography className="login-card-kicker">ยินดีต้อนรับ</Typography>
              <Typography component="h2" id="login-heading" className="login-card-title">เข้าสู่ระบบ</Typography>
              <Typography className="login-card-description">บัญชีทดลอง: admin@hospital.go.th · รหัสผ่าน: demo1234</Typography>
            </Box>

            <Box component="form" noValidate onSubmit={handleSubmit} className="login-form">
              {error && <Alert severity="error" role="alert">{error}</Alert>}
              {notice && <Alert severity="info" role="status">{notice}</Alert>}
              <TextField
                id="login-email"
                label="อีเมลเจ้าหน้าที่"
                type="email"
                autoComplete="username"
                placeholder="name@hospital.go.th"
                value={email}
                onChange={(event) => { setEmail(event.target.value); setError(''); setNotice('') }}
                fullWidth
                required
                slotProps={{ htmlInput: { 'aria-describedby': 'email-help' } }}
                helperText={<span id="email-help">ใช้อีเมลที่ได้รับจากผู้ดูแลระบบ</span>}
              />
              <TextField
                id="login-password"
                label="รหัสผ่าน"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="กรอกรหัสผ่าน"
                value={password}
                onChange={(event) => { setPassword(event.target.value); setError(''); setNotice('') }}
                fullWidth
                required
                slotProps={{ input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                        aria-pressed={showPassword}
                        onClick={() => setShowPassword((visible) => !visible)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOffOutlined /> : <VisibilityOutlined />}
                      </IconButton>
                    </InputAdornment>
                  ),
                } }}
              />
              <Box className="login-options">
                <FormControlLabel
                  control={<Checkbox checked={remember} onChange={(event) => setRemember(event.target.checked)} size="small" />}
                  label="จดจำอีเมลบนอุปกรณ์นี้"
                />
                <Button type="button" variant="text" className="forgot-link" onClick={() => setNotice('กรุณาติดต่อผู้ดูแลระบบเพื่อขอเปลี่ยนรหัสผ่าน')}>
                  ลืมรหัสผ่าน?
                </Button>
              </Box>
              <Button type="submit" variant="contained" size="large" fullWidth endIcon={<ArrowForwardRounded />} className="login-submit">
                เข้าสู่ระบบ
              </Button>
            </Box>

            <Box className="login-card-footer">
              <Typography>มีปัญหาในการเข้าใช้งาน?</Typography>
              <Typography>ติดต่อเจ้าหน้าที่ IT ภายในโรงพยาบาล</Typography>
            </Box>
          </Paper>
        </Box>

        <Box component="footer" className="login-footer">
          <Typography>MedTrack IT <span>·</span> ระบบทะเบียนครุภัณฑ์</Typography>
          <Typography>สำหรับการใช้งานภายในองค์กรเท่านั้น</Typography>
        </Box>
      </Box>
    </Box>
  )
}
