import { useState, type FormEvent } from 'react'
import {
  Alert,
  Box,
  Button,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  Stack as MuiStack,
  type SxProps,
  type Theme,
  TextField,
  Typography,
} from '@mui/material'
import AddBoxOutlined from '@mui/icons-material/AddBoxOutlined'
import CloseRounded from '@mui/icons-material/CloseRounded'
import type { ReactNode } from 'react'

type FlexStackProps = {
  direction?: string | Record<string, string>
  spacing?: number
  gap?: number
  alignItems?: string | Record<string, string>
  justifyContent?: string | Record<string, string>
  sx?: SxProps<Theme>
  children?: ReactNode
}

function Stack({ direction = 'column', spacing = 0, gap, alignItems, justifyContent, sx, children }: FlexStackProps) {
  const layoutSx = { display: 'flex', flexDirection: direction, gap: gap ?? spacing, alignItems, justifyContent, ...sx as object } as SxProps<Theme>
  return <MuiStack sx={layoutSx}>{children}</MuiStack>
}

export type AddFromValues = {
  assetCode: string
  serial: string
  type: 'Notebook' | 'All-in-One'
  model: string
  status: 'ใช้งานปกติ' | 'สำรองคลัง IT'
  department: string
  building: string
  floorRoom: string
  holder: string
}

type AddFromProps = {
  onSubmit?: (values: AddFromValues) => void
  onClose?: () => void
}

const emptyValues: AddFromValues = {
  assetCode: '',
  serial: '',
  type: 'Notebook',
  model: '',
  status: 'ใช้งานปกติ',
  department: '',
  building: '',
  floorRoom: '',
  holder: '',
}

export default function AddFrom({ onSubmit, onClose }: AddFromProps) {
  const [values, setValues] = useState<AddFromValues>(emptyValues)
  const [saved, setSaved] = useState(false)

  const update = (field: keyof AddFromValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setSaved(false)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit?.(values)
    setValues(emptyValues)
    setSaved(true)
  }

  const handleReset = () => {
    setValues(emptyValues)
    setSaved(false)
  }

  return (
    <Paper
      component="section"
      variant="outlined"
      aria-labelledby="add-equipment-title"
      sx={{ width: '100%', p: { xs: 2, sm: 3 }, borderColor: 'divider', position: 'relative' }}
    >
      <Stack spacing={2}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box sx={{ display: 'grid', placeItems: 'center', width: 34, height: 34, borderRadius: 1, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
              <AddBoxOutlined fontSize="small" />
            </Box>
            <Typography id="add-equipment-title" component="h2" variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>
              เพิ่มอุปกรณ์ใหม่เข้าระบบ
            </Typography>
          </Stack>
          {onClose && <IconButton aria-label="ปิดหน้าต่าง" onClick={onClose} size="small" sx={{ position: 'absolute', top: 8, right: 8 }}><CloseRounded /></IconButton>}
        </Stack>

        <Divider />

        <Box component="form" onSubmit={handleSubmit}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
            <TextField required label="รหัสครุภัณฑ์" name="assetCode" placeholder="7440-001-0120" value={values.assetCode} onChange={(event) => update('assetCode', event.target.value)} slotProps={{ htmlInput: { className: 'mono' } }} />
            <TextField required label="Serial Number" name="serial" placeholder="CN-09X88L" value={values.serial} onChange={(event) => update('serial', event.target.value)} slotProps={{ htmlInput: { className: 'mono' } }} />
            <TextField select label="ประเภทอุปกรณ์" name="type" value={values.type} onChange={(event) => update('type', event.target.value)}>
              <MenuItem value="Notebook">Notebook</MenuItem>
              <MenuItem value="All-in-One">All-in-One</MenuItem>
            </TextField>
            <TextField required label="ยี่ห้อ / รุ่น" name="model" placeholder="Dell Latitude 5440" value={values.model} onChange={(event) => update('model', event.target.value)} />
            <TextField select label="สถานะใช้งาน" name="status" value={values.status} onChange={(event) => update('status', event.target.value)}>
              <MenuItem value="ใช้งานปกติ">ใช้งานปกติ</MenuItem>
              <MenuItem value="สำรองคลัง IT">สำรองคลัง IT</MenuItem>
            </TextField>
            <TextField required label="หน่วยงานปัจจุบัน" name="department" placeholder="เช่น หอผู้ป่วยใน 5A" value={values.department} onChange={(event) => update('department', event.target.value)} />
            <TextField required label="อาคาร" name="building" placeholder="อาคารเฉลิมพระเกียรติ" value={values.building} onChange={(event) => update('building', event.target.value)} />
            <TextField required label="ชั้น / ห้อง" name="floorRoom" placeholder="ชั้น 5 · ห้อง 502" value={values.floorRoom} onChange={(event) => update('floorRoom', event.target.value)} />
            <TextField label="ผู้รับผิดชอบ" name="holder" placeholder="ชื่อผู้รับผิดชอบประจำหน่วยงาน" value={values.holder} onChange={(event) => update('holder', event.target.value)} sx={{ gridColumn: { xs: 'auto', sm: '1 / -1' } }} />
          </Box>

          {saved && <Alert severity="success" role="status" sx={{ mt: 2 }}>บันทึกอุปกรณ์ใหม่เรียบร้อยแล้ว</Alert>}

          <Stack direction={{ xs: 'column-reverse', sm: 'row' }} justifyContent="flex-end" spacing={1} sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
            <Button type="button" variant="outlined" onClick={handleReset}>ล้างข้อมูล</Button>
            <Button type="submit" variant="contained">บันทึกอุปกรณ์ใหม่</Button>
          </Stack>
        </Box>
      </Stack>
    </Paper>
  )
}
