import { useEffect, useState, type FormEvent } from 'react'
import { Alert, Box, Button, Divider, FormControl, FormControlLabel, FormLabel, IconButton, MenuItem, Paper, Radio, RadioGroup, TextField, Typography } from '@mui/material'
import AddBoxOutlined from '@mui/icons-material/AddBoxOutlined'
import CloseRounded from '@mui/icons-material/CloseRounded'

export type AddFromValues = {
  device_id: string
  serial_number: string
  device_type: 'Notebook' | 'All-in-One'
  contract_id: string
  current_location_id: string
}

type LocationOption = { location_id: string | number; department: string; building: string; floor: string | number }
type ContractOption = { contract_id: string | number; contract_number: string }
type AddFromProps = {
  locations: LocationOption[]
  onSubmit: (values: AddFromValues) => Promise<void>
  onClose: () => void
}

const emptyValues: AddFromValues = {
  device_id: '', serial_number: '', device_type: 'Notebook', contract_id: '', current_location_id: '',
}

export default function AddFrom({ locations, onSubmit, onClose }: AddFromProps) {
  const [values, setValues] = useState<AddFromValues>(emptyValues)
  const [deviceType, setDeviceType] = useState<AddFromValues['device_type'] | ''>('')
  const [contracts, setContracts] = useState<ContractOption[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/contracts', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('โหลดสัญญาไม่สำเร็จ')
        const data: unknown = await response.json()
        if (!Array.isArray(data)) throw new Error('รูปแบบข้อมูลสัญญาไม่ถูกต้อง')
        setContracts(data as ContractOption[])
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'โหลดสัญญาไม่สำเร็จ')
      })
    return () => controller.abort()
  }, [])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    if (!deviceType) {
      setError('กรุณาเลือก Notebook หรือ All-in-One')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onSubmit({ ...values, device_type: deviceType })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'เพิ่มอุปกรณ์ไม่สำเร็จ')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Paper component="section" variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <AddBoxOutlined color="primary" />
        <Typography variant="h6" sx={{ flexGrow: 1 }}>เพิ่มอุปกรณ์</Typography>
        <IconButton aria-label="ปิดหน้าต่าง" disabled={busy} onClick={onClose}><CloseRounded /></IconButton>
      </Box>
      <Divider />
      <Box component="form" onSubmit={submit} sx={{ mt: 2 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
          <TextField required label="รหัสครุภัณฑ์" value={values.device_id} onChange={(e) => setValues({ ...values, device_id: e.target.value })} />
          <TextField required label="Serial Number" value={values.serial_number} onChange={(e) => setValues({ ...values, serial_number: e.target.value })} />
          <FormControl required sx={{ gridColumn: '1 / -1' }}>
            <FormLabel id="device-type-label">ประเภทอุปกรณ์</FormLabel>
            <RadioGroup row aria-labelledby="device-type-label" name="device_type" value={deviceType}
              onChange={(e) => setDeviceType(e.target.value as AddFromValues['device_type'])}>
              <FormControlLabel value="Notebook" control={<Radio />} label="Notebook" />
              <FormControlLabel value="All-in-One" control={<Radio />} label="All-in-One" />
            </RadioGroup>
          </FormControl>
          <TextField select required label="สถานที่ปัจจุบัน" value={values.current_location_id} onChange={(e) => setValues({ ...values, current_location_id: e.target.value })}>
            {locations.map((location) => <MenuItem key={location.location_id} value={String(location.location_id)}>
              {location.department} · {location.building} · ชั้น {location.floor}
            </MenuItem>)}
          </TextField>
          <TextField select label="สัญญา" value={values.contract_id} onChange={(e) => setValues({ ...values, contract_id: e.target.value })}>
            <MenuItem value="">ไม่มีสัญญา</MenuItem>
            {contracts.map((contract) => <MenuItem key={contract.contract_id} value={String(contract.contract_id)}>{contract.contract_number}</MenuItem>)}
          </TextField>
        </Box>
        {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2 }}>
          <Button disabled={busy} onClick={onClose}>ยกเลิก</Button>
          <Button type="submit" variant="contained" disabled={busy}>บันทึกอุปกรณ์</Button>
        </Box>
      </Box>
    </Paper>
  )
}
