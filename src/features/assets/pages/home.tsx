import { useEffect, useMemo, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import {
  Alert, Box, Button, Dialog,
  DialogActions, DialogContent, DialogTitle, IconButton, InputAdornment, Menu, MenuItem,
  Paper, Stack as MuiStack, Tab, Tabs, TextField, Typography,
  type SxProps, type Theme,
} from '@mui/material'
import DevicesRounded from '@mui/icons-material/DevicesRounded'
import SearchRounded from '@mui/icons-material/SearchRounded'
import RestartAltRounded from '@mui/icons-material/RestartAltRounded'
import MoreHorizRounded from '@mui/icons-material/MoreHorizRounded'
import Navbar from '../../../components/Navbar'
import '../../../App.css'
import AddFrom from '../components/AddFrom'
import Tableassets, { type Equipment, type HistoryEntry } from '../components/Tableassets'

import InspectorPanel from '../components/Log'
type FlexProps = {
  direction?: string | Record<string, string>; spacing?: number; gap?: number
  alignItems?: string | Record<string, string>; justifyContent?: string | Record<string, string>
  flexWrap?: string; minWidth?: number | string; sx?: SxProps<Theme>
  children?: ReactNode; [key: string]: unknown
}
function Stack({ direction = 'column', spacing = 0, gap, alignItems, justifyContent, flexWrap, minWidth, sx, children, ...props }: FlexProps) {
  const layoutSx = { display: 'flex', flexDirection: direction, gap: gap ?? spacing, alignItems, justifyContent, flexWrap, minWidth, ...sx as object } as SxProps<Theme>
  return <MuiStack {...props} sx={layoutSx}>{children}</MuiStack>
}

const formatNow = () => new Intl.DateTimeFormat('th-TH-u-ca-buddhist', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).replace(',', '')
type Location = {
  location_id: number | string
  department: string
  building: string
  floor: string | number
}
function Home() {
  const [locations, setLocations] = useState<Location[]>([])
  const [locationAnchor, setLocationAnchor] = useState<HTMLElement | null>(null)
  const [locationAction, setLocationAction] = useState<'edit' | 'delete' | null>(null)
  const [locationDraft, setLocationDraft] = useState<Location | null>(null)
  const [locationError, setLocationError] = useState('')
  const [locationBusy, setLocationBusy] = useState(false)
  const [addFormOpen, setAddFormOpen] = useState(false)
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [loadingDevices, setLoadingDevices] = useState(true)
  const [deviceError, setDeviceError] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [moveOpen, setMoveOpen] = useState(false)
  const [moveForm, setMoveForm] = useState({ department: '', building: '', floor: '', room: '', holder: '' })
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const [menuId, setMenuId] = useState<string | null>(null)
  const [statusId, setStatusId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    fetch('/api/device')
      .then(async (response) => {
        const body: unknown = await response.json()
        if (!response.ok) {
          const message = typeof body === 'object' && body !== null && 'error' in body ? String(body.error) : 'โหลดข้อมูลอุปกรณ์ไม่สำเร็จ'
          throw new Error(message)
        }
        if (!Array.isArray(body)) throw new Error('รูปแบบข้อมูลอุปกรณ์จาก server ไม่ถูกต้อง')
        return (body as Record<string, unknown>[]).map((row): Equipment => {
          const id = String(row.device_id ?? '')
          const deviceType = String(row.device_type ?? 'อุปกรณ์')
          const location = locations.find(
            (item) => String(item.location_id) === String(row.current_location_id),
          )
          return {
            id,
            assetCode: id || '-',
            serial: String(row.serial_number ?? '-'),
            type: deviceType === 'All-in-One' ? 'All-in-One' : 'Notebook',
            model: String(row.model ?? deviceType),
            status: 'ใช้งานปกติ',
            department: location?.department ?? 'ไม่ระบุหน่วยงาน',
            building: location?.building ?? '-', floor: String(location?.floor ?? '-'), room: '-', holder: '-',
            updatedAt: String(row.current_location_updated_at ?? row.updated_at ?? row.created_at ?? '-'),
            history: [],
          }
        }).filter((item) => item.id !== '')
      })
      .then((devices) => {
        if (!active) return
        setEquipment(devices)
        setSelectedId(devices[0]?.id ?? '')
        setDeviceError('')
      })
      .catch((error: unknown) => {
        if (!active) return
        setEquipment([])
        setSelectedId('')
        setDeviceError(error instanceof Error ? error.message : 'เชื่อมต่อ API ไม่สำเร็จ')
      })
      .finally(() => { if (active) setLoadingDevices(false) })
    return () => { active = false }
  }, [locations])
  useEffect(() => {
  const controller = new AbortController()

  fetch('/api/locations', { signal: controller.signal })
    .then(res => {
      if (!res.ok) throw new Error('โหลดสถานที่ไม่สำเร็จ')
      return res.json()
    })
    .then((data: Location[]) => setLocations(data))
    .catch(error => {
      if (!controller.signal.aborted) console.error(error)
    })

  return () => controller.abort()
}, [])

  const filtered = useMemo(() => equipment.filter((item) => {
    const term = query.trim().toLocaleLowerCase()
    const matchesQuery = !term || [item.assetCode, item.serial, item.department, item.model, item.building].some((value) => value.toLocaleLowerCase().includes(term))
    return matchesQuery && (typeFilter === 'all' || item.type === typeFilter)
  }), [equipment, query, typeFilter])
  const filteredLocations = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    return locations.filter((location) =>
      !term || [location.location_id, location.department, location.building, location.floor]
        .some((value) => String(value ?? '').toLocaleLowerCase().includes(term)),
    )
  }, [locations, query])
  const selected = filtered.find((item) => item.id === selectedId) ?? filtered[0]

  const openLocationMenu = (event: MouseEvent<HTMLElement>, location: Location) => {
    setLocationDraft({ ...location })
    setLocationAnchor(event.currentTarget)
    setLocationError('')
  }
  const saveLocationAction = async () => {
    if (!locationDraft || !locationAction || locationBusy) return
    setLocationBusy(true)
    setLocationError('')
    try {
      const response = await fetch('/api/locations/' + encodeURIComponent(locationDraft.location_id), {
        method: locationAction === 'edit' ? 'PUT' : 'DELETE',
        ...(locationAction === 'edit' ? {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...locationDraft, floor: String(locationDraft.floor) }),
        } : {}),
      })
      const body = await response.json() as Location & { error?: string }
      if (!response.ok) throw new Error(body.error || 'ดำเนินการไม่สำเร็จ')
      setLocations((items) => locationAction === 'delete'
        ? items.filter((item) => String(item.location_id) !== String(locationDraft.location_id))
        : items.map((item) => String(item.location_id) === String(locationDraft.location_id) ? body : item))
      setNotice(locationAction === 'delete' ? 'ลบสถานที่แล้ว' : 'แก้ไขสถานที่แล้ว')
      setLocationAction(null)
      setLocationDraft(null)
    } catch (error: unknown) {
      setLocationError(error instanceof Error ? error.message : 'เชื่อมต่อ API ไม่สำเร็จ')
    } finally {
      setLocationBusy(false)
    }
  }

  const selectEquipment = (id: string) => { setSelectedId(id); setMoveOpen(false); setMoveForm({ department: '', building: '', floor: '', room: '', holder: '' }) }
  const openMenu = (event: MouseEvent<HTMLElement>, item: Equipment) => { event.stopPropagation(); setMenuAnchor(event.currentTarget); setMenuId(item.id) }
  const closeMenu = () => { setMenuAnchor(null); setMenuId(null) }
  const deleteEquipment = async () => {
    const id = menuId
    if (!id) return

    try {
      const response = await fetch(`/api/device/${encodeURIComponent(id)}`, { method: 'DELETE' })
      const body = await response.json().catch(() => ({})) as { error?: string }
      if (!response.ok) throw new Error(body.error || 'ลบรายการอุปกรณ์ไม่สำเร็จ')

      const remaining = equipment.filter((item) => item.id !== id)
      setEquipment(remaining)
      if (selectedId === id) setSelectedId(remaining[0]?.id ?? '')
      setDeviceError('')
      setNotice('ลบรายการอุปกรณ์แล้ว')
    } catch (error: unknown) {
      setDeviceError(error instanceof Error ? error.message : 'เชื่อมต่อ API ไม่สำเร็จ')
    } finally {
      closeMenu()
    }
  }
  const handleMove = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selected) return
    const at = formatNow()
    const entry: HistoryEntry = { ...moveForm, room: moveForm.room || 'ไม่ระบุ', holder: moveForm.holder || selected.holder, at, by: 'ธนากร ศรีสุข (IT)' }
    setEquipment((items) => items.map((item) => item.id === selected.id ? { ...item, ...entry, updatedAt: at, history: [entry, ...item.history] } : item))
    setMoveOpen(false); setMoveForm({ department: '', building: '', floor: '', room: '', holder: '' }); setNotice('บันทึกการย้ายตำแหน่งแล้ว')
  }
  return <>
    <Box className="app-shell">
      <Navbar onAddEquipment={() => setAddFormOpen(true)} />
      <Box component="main" className="workspace">
        <Paper variant="outlined" className="search-panel">
          <Box className="search-row"><TextField fullWidth value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ค้นหารหัสครุภัณฑ์, Serial Number หรือหน่วยงาน" slotProps={{ htmlInput: { 'aria-label': 'ค้นหาอุปกรณ์' }, input: { startAdornment: <InputAdornment position="start"><SearchRounded color="action" /></InputAdornment> } }} />
            <Button variant="text" startIcon={<RestartAltRounded />} onClick={() => { setQuery(''); setTypeFilter('all') }} className="reset-button">ล้างตัวกรอง</Button>
          </Box>
          <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1.5}>
            <Tabs value={typeFilter} onChange={(_, value: string) => setTypeFilter(value)} aria-label="กรองรายการ" className="type-tabs"><Tab value="all" label="ทั้งหมด" /><Tab value="Notebook" label="Notebook" /><Tab value="All-in-One" label="All-in-One" /><Tab value="locations" label="Locations" /></Tabs>
            <Typography variant="body2" color="text.secondary">พบ <b>{typeFilter === 'locations' ? filteredLocations.length : filtered.length}</b> รายการ</Typography>
          </Stack>
        </Paper>

        {notice && <Alert severity="success" onClose={() => setNotice('')} className="notice">{notice}</Alert>}
        {deviceError && <Alert severity="error" className="notice">{deviceError}</Alert>}
        {loadingDevices && <Alert severity="info" className="notice">กำลังโหลดข้อมูลจาก SQLite…</Alert>}
        <Box className="content-grid">
          {typeFilter === 'locations' ? (
            <Paper variant="outlined" className="equipment-panel">
              <Box className="panel-heading">
                <Typography variant="h6" className="section-title">สถานที่</Typography>
              </Box>
              <Box sx={{ overflowX: 'auto' }}>
                <table className="equipment-table">
                  <thead><tr><th>Location ID</th><th>หน่วยงาน</th><th>อาคาร</th><th>ชั้น</th><th aria-label="เมนู" /></tr></thead>
                  <tbody>
                    {filteredLocations.map((location) => (
                      <tr key={location.location_id}>
                        <td>{location.location_id}</td><td>{location.department}</td>
                        <td>{location.building}</td><td>{location.floor}</td>
                        <td><IconButton size="small" aria-label={'เมนูสถานที่ ' + location.location_id} onClick={(event) => openLocationMenu(event, location)}><MoreHorizRounded /></IconButton></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredLocations.length === 0 && <Typography sx={{ p: 2 }}>ไม่พบข้อมูลสถานที่</Typography>}
              </Box>
            </Paper>
          ) : !loadingDevices && !deviceError && <Tableassets equipment={filtered} selectedId={selected?.id} onSelect={selectEquipment} onOpenMenu={openMenu} />}

          {typeFilter !== 'locations' && filtered.length === 0 && <Paper variant="outlined" className="no-selection"><DevicesRounded /><Typography variant="h6">ไม่พบอุปกรณ์ที่ค้นหา</Typography><Typography variant="body2" color="text.secondary">ปรับคำค้นหาหรือตัวกรองเพื่อดูรายการ</Typography></Paper>}
        </Box>
      </Box>
    </Box>

    <Menu anchorEl={locationAnchor} open={Boolean(locationAnchor)} onClose={() => setLocationAnchor(null)}>
      <MenuItem onClick={() => { setLocationAnchor(null); setLocationAction('edit') }}>แก้ไข</MenuItem>
      <MenuItem onClick={() => { setLocationAnchor(null); setLocationAction('delete') }} className="delete-menu-item">ลบ</MenuItem>
    </Menu>
    <Dialog open={Boolean(locationAction && locationDraft)} onClose={() => { if (!locationBusy) setLocationAction(null) }} fullWidth maxWidth="xs">
      <DialogTitle>{locationAction === 'edit' ? 'แก้ไขสถานที่' : 'ยืนยันการลบสถานที่'}</DialogTitle>
      <DialogContent>
        {locationDraft && (locationAction === 'edit' ? (
          <Stack gap={2} sx={{ pt: 1 }}>
            <TextField label="Location ID" value={locationDraft.location_id} disabled />
            <TextField label="หน่วยงาน" value={locationDraft.department} onChange={(event) => setLocationDraft({ ...locationDraft, department: event.target.value })} />
            <TextField label="อาคาร" value={locationDraft.building} onChange={(event) => setLocationDraft({ ...locationDraft, building: event.target.value })} />
            <TextField label="ชั้น" value={locationDraft.floor} onChange={(event) => setLocationDraft({ ...locationDraft, floor: event.target.value })} />
          </Stack>
        ) : <Typography>ต้องการลบสถานที่ {locationDraft.department} ใช่หรือไม่</Typography>)}
        {locationError && <Alert severity="error" sx={{ mt: 2 }}>{locationError}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button disabled={locationBusy} onClick={() => setLocationAction(null)}>ยกเลิก</Button>
        <Button variant="contained" color={locationAction === 'delete' ? 'error' : 'primary'} disabled={locationBusy} onClick={saveLocationAction}>
          {locationAction === 'delete' ? 'ยืนยันการลบ' : 'บันทึก'}
        </Button>
      </DialogActions>
    </Dialog>
    <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}><MenuItem onClick={() => { setStatusId(menuId); setSelectedId(menuId ?? selectedId); closeMenu() }}>ดูสถานะ</MenuItem><MenuItem onClick={deleteEquipment} className="delete-menu-item">ลบรายการ</MenuItem></Menu>
    <Dialog open={Boolean(statusId)} onClose={() => { setStatusId(null); setMoveOpen(false) }} fullWidth maxWidth="md">
      <DialogTitle>สถานะและประวัติตำแหน่ง</DialogTitle>
      <DialogContent dividers>
        {equipment.find((item) => item.id === statusId) && <InspectorPanel
          item={equipment.find((item) => item.id === statusId)!}
          moveForm={moveForm}
          moveOpen={moveOpen}
          onMoveFormChange={setMoveForm}
          onToggleMove={() => setMoveOpen((open) => !open)}
          onMove={(event) => { handleMove(event); setStatusId(null) }}
        />}
      </DialogContent>
    </Dialog>
    <Dialog
      open={addFormOpen}
      onClose={() => setAddFormOpen(false)}
      fullWidth
      maxWidth="md"
    >
      <DialogContent sx={{ p: { xs: 1.5, sm: 3 } }}>
        <AddFrom
          onClose={() => setAddFormOpen(false)}
          onSubmit={() => {
            // เพิ่ม values เข้า state รายการอุปกรณ์ตรงนี้
            setAddFormOpen(false)
          }}
        />
      </DialogContent>
    </Dialog>
  </>
    
}

export default Home
