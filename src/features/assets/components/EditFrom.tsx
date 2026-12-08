import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import {
  Alert, Box, Button, Divider, IconButton, MenuItem, Paper, Stack as MuiStack,
  TextField, Typography, type SxProps, type Theme,
} from '@mui/material'
import EditOutlined from '@mui/icons-material/EditOutlined'
import CloseRounded from '@mui/icons-material/CloseRounded'
import type { Equipment } from './Tableasset'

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

export type EditFromValues = Pick<Equipment,
  'assetCode' | 'serial' | 'type' | 'model' | 'status' | 'department' | 'building' | 'floor' | 'room' | 'holder'
>

type EditFromProps = {
  item: Equipment
  onSubmit: (values: EditFromValues) => void
  onClose?: () => void
}

const toValues = (item: Equipment): EditFromValues => ({
  assetCode: item.assetCode,
  serial: item.serial,
  type: item.type,
  model: item.model,
  status: item.status,
  department: item.department,
  building: item.building,
  floor: item.floor,
  room: item.room,
  holder: item.holder,
})

export default function EditFrom({ item, onSubmit, onClose }: EditFromProps) {
  const [values, setValues] = useState<EditFromValues>(() => toValues(item))
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setValues(toValues(item))
    setSaved(false)
  }, [item])

  const update = <K extends keyof EditFromValues>(field: K, value: EditFromValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }))
    setSaved(false)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit(values)
    setSaved(true)
  }

  return (
    <Paper component="section" variant="outlined" aria-labelledby="edit-equipment-title" sx={{ width: '100%', p: { xs: 2, sm: 3 }, borderColor: 'divider', position: 'relative' }}>
      <Stack spacing={2}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box sx={{ display: 'grid', placeItems: 'center', width: 34, height: 34, borderRadius: 1, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
              <EditOutlined fontSize="small" />
            </Box>
            <Box>
              <Typography id="edit-equipment-title" component="h2" variant="h6" sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}>แก้ไขข้อมูลอุปกรณ์</Typography>
              <Typography variant="body2" color="text.secondary">{item.assetCode}</Typography>
            </Box>
          </Stack>
          {onClose && <IconButton aria-label="ปิดหน้าต่าง" onClick={onClose} size="small" sx={{ position: 'absolute', top: 8, right: 8 }}><CloseRounded /></IconButton>}
        </Stack>

        <Divider />

        <Box component="form" onSubmit={handleSubmit}>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
            <TextField required label="รหัสครุภัณฑ์" value={values.assetCode} onChange={(event) => update('assetCode', event.target.value)} slotProps={{ htmlInput: { className: 'mono' } }} />
            <TextField required label="Serial Number" value={values.serial} onChange={(event) => update('serial', event.target.value)} slotProps={{ htmlInput: { className: 'mono' } }} />
            <TextField select label="ประเภทอุปกรณ์" value={values.type} onChange={(event) => update('type', event.target.value as Equipment['type'])}>
              <MenuItem value="Notebook">Notebook</MenuItem><MenuItem value="All-in-One">All-in-One</MenuItem>
            </TextField>
            <TextField required label="ยี่ห้อ / รุ่น" value={values.model} onChange={(event) => update('model', event.target.value)} />
            <TextField select label="สถานะใช้งาน" value={values.status} onChange={(event) => update('status', event.target.value as Equipment['status'])}>
              <MenuItem value="ใช้งานปกติ">ใช้งานปกติ</MenuItem><MenuItem value="สำรองคลัง IT">สำรองคลัง IT</MenuItem>
            </TextField>
            <TextField required label="หน่วยงานปัจจุบัน" value={values.department} onChange={(event) => update('department', event.target.value)} />
            <TextField required label="อาคาร" value={values.building} onChange={(event) => update('building', event.target.value)} />
            <TextField required label="ชั้น" value={values.floor} onChange={(event) => update('floor', event.target.value)} />
            <TextField required label="ห้อง" value={values.room} onChange={(event) => update('room', event.target.value)} />
            <TextField label="ผู้รับผิดชอบ" value={values.holder} onChange={(event) => update('holder', event.target.value)} sx={{ gridColumn: { xs: 'auto', sm: '1 / -1' } }} />
          </Box>
          {saved && <Alert severity="success" role="status" sx={{ mt: 2 }}>บันทึกการแก้ไขเรียบร้อยแล้ว</Alert>}
          <Stack direction={{ xs: 'column-reverse', sm: 'row' }} justifyContent="flex-end" spacing={1} sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
            {onClose && <Button type="button" variant="outlined" onClick={onClose}>ยกเลิก</Button>}
            <Button type="submit" variant="contained">บันทึกการแก้ไข</Button>
          </Stack>
        </Box>
      </Stack>
    </Paper>
  )
}
