import { useEffect, useMemo, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import {
  Alert, Box, Button, Dialog,
  DialogContent, DialogTitle, InputAdornment, Menu, MenuItem,
  Paper, Stack as MuiStack, Tab, Tabs, TextField, Typography,
  type SxProps, type Theme,
} from '@mui/material'
import DevicesRounded from '@mui/icons-material/DevicesRounded'
import SearchRounded from '@mui/icons-material/SearchRounded'
import RestartAltRounded from '@mui/icons-material/RestartAltRounded'
import Navbar from '../../../components/Navbar'
import '../../../App.css'
import AddFrom from '../components/AddFrom'
import Tableasset, { type Equipment, type HistoryEntry } from '../components/Tableasset'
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

const stamp = (date: string) => date
const initialEquipment: Equipment[] = [
  { id: 'eq-1', assetCode: '7440-001-0042', serial: 'CN-08K92M-74261', type: 'Notebook', model: 'Dell Latitude 7440', status: 'ใช้งานปกติ', department: 'อายุรกรรมหญิง', building: 'อาคารเฉลิมพระเกียรติ', floor: 'ชั้น 6', room: 'ห้อง 604', holder: 'พญ. พิมพ์ชนก วัฒนกุล', updatedAt: stamp('30/11/2569 09:42'), history: [
    { department: 'อายุรกรรมหญิง', building: 'อาคารเฉลิมพระเกียรติ', floor: 'ชั้น 6', room: 'ห้อง 604', holder: 'พญ. พิมพ์ชนก วัฒนกุล', at: '30/11/2569 09:42', by: 'ธนากร ศรีสุข (IT)' },
    { department: 'ห้องฉุกเฉิน', building: 'อาคารผู้ป่วยนอก', floor: 'ชั้น 1', room: 'ห้องคัดกรอง', holder: 'นพ. กิตติพงษ์ ใจดี', at: '18/08/2569 13:15', by: 'ศิริพร นาคทอง (IT)' },
    { department: 'ศูนย์เทคโนโลยีสารสนเทศ', building: 'อาคารอำนวยการ', floor: 'ชั้น 2', room: 'ห้อง IT-204', holder: 'คลังอุปกรณ์ IT', at: '05/02/2569 10:20', by: 'ธนากร ศรีสุข (IT)' },
  ] },
  { id: 'eq-2', assetCode: '7440-001-0043', serial: 'CN-08K92M-74262', type: 'Notebook', model: 'Dell Latitude 7440', status: 'ใช้งานปกติ', department: 'ห้องผ่าตัด', building: 'อาคารศัลยกรรม', floor: 'ชั้น 3', room: 'ห้อง OR-2', holder: 'พว. อรทัย สุขสวัสดิ์', updatedAt: stamp('29/11/2569 16:08'), history: [{ department: 'ห้องผ่าตัด', building: 'อาคารศัลยกรรม', floor: 'ชั้น 3', room: 'ห้อง OR-2', holder: 'พว. อรทัย สุขสวัสดิ์', at: '29/11/2569 16:08', by: 'ธนากร ศรีสุข (IT)' }] },
  { id: 'eq-3', assetCode: '7440-001-0044', serial: 'PF4K2L9X', type: 'Notebook', model: 'Lenovo ThinkPad T14 Gen 4', status: 'สำรองคลัง IT', department: 'คลังอุปกรณ์ IT', building: 'อาคารอำนวยการ', floor: 'ชั้น 2', room: 'ห้อง IT-204', holder: 'คลังอุปกรณ์ IT', updatedAt: stamp('27/11/2569 11:30'), history: [{ department: 'คลังอุปกรณ์ IT', building: 'อาคารอำนวยการ', floor: 'ชั้น 2', room: 'ห้อง IT-204', holder: 'คลังอุปกรณ์ IT', at: '27/11/2569 11:30', by: 'ศิริพร นาคทอง (IT)' }] },
  { id: 'eq-4', assetCode: '7440-002-0018', serial: 'AIO-7N4P-12083', type: 'All-in-One', model: 'HP ProOne 440 G9', status: 'ใช้งานปกติ', department: 'เวชระเบียน', building: 'อาคารผู้ป่วยนอก', floor: 'ชั้น 1', room: 'จุดลงทะเบียน 3', holder: 'คุณวราภรณ์ พูลผล', updatedAt: stamp('26/11/2569 08:55'), history: [{ department: 'เวชระเบียน', building: 'อาคารผู้ป่วยนอก', floor: 'ชั้น 1', room: 'จุดลงทะเบียน 3', holder: 'คุณวราภรณ์ พูลผล', at: '26/11/2569 08:55', by: 'ธนากร ศรีสุข (IT)' }] },
  { id: 'eq-5', assetCode: '7440-002-0019', serial: 'AIO-7N4P-12084', type: 'All-in-One', model: 'HP ProOne 440 G9', status: 'ใช้งานปกติ', department: 'รังสีวิทยา', building: 'อาคารวินิจฉัย', floor: 'ชั้น 1', room: 'ห้องเอกซเรย์ 2', holder: 'คุณชลธิชา บุญมี', updatedAt: stamp('24/11/2569 14:12'), history: [{ department: 'รังสีวิทยา', building: 'อาคารวินิจฉัย', floor: 'ชั้น 1', room: 'ห้องเอกซเรย์ 2', holder: 'คุณชลธิชา บุญมี', at: '24/11/2569 14:12', by: 'ศิริพร นาคทอง (IT)' }] },
]

const emptyForm = { assetCode: '', serial: '', type: 'Notebook' as Equipment['type'], model: '', department: '', building: '', floor: '', room: '', holder: '' }
const formatNow = () => new Intl.DateTimeFormat('th-TH-u-ca-buddhist', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).replace(',', '')

function Home() {
  const [addFormOpen, setAddFormOpen] = useState(false)
  const [equipment, setEquipment] = useState(initialEquipment)
  const [loadingDevices, setLoadingDevices] = useState(true)
  const [deviceError, setDeviceError] = useState('')
  const [selectedId, setSelectedId] = useState('eq-1')
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [moveOpen, setMoveOpen] = useState(false)
  const [moveForm, setMoveForm] = useState({ department: '', building: '', floor: '', room: '', holder: '' })
  const [dialog, setDialog] = useState<'add' | 'edit' | null>(null)
  const [editId, setEditId] = useState<string | null>(null)
  const [assetForm, setAssetForm] = useState(emptyForm)
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const [menuId, setMenuId] = useState<string | null>(null)
  const [statusId, setStatusId] = useState<string | null>(null)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    fetch('/api/device')
      .then(async (response) => {
        const body = await response.json()
        if (!response.ok) throw new Error(body.error || 'โหลดข้อมูลอุปกรณ์ไม่สำเร็จ')
        return body as Record<string, unknown>[]
      })
      .then((rows) => {
        if (!active) return
        const devices: Equipment[] = rows.map((row) => {
          const location = String(row.current_location_id ?? 'ไม่ระบุตำแหน่ง')
          const type = String(row.device_type ?? 'อุปกรณ์')
          const updatedAt = String(row.current_location_updated_at ?? row.updated_at ?? row.created_at ?? '-')
          return {
            id: String(row.device_id ?? row.id ?? ''),
            assetCode: String(row.device_id ?? row.asset_code ?? row.id ?? '-'),
            serial: String(row.serial_number ?? row.serial ?? '-'),
            type: (type === 'Notebook' || type === 'All-in-One' ? type : 'Notebook'),
            model: String(row.model ?? row.device_type ?? 'ไม่ระบุรุ่น'),
            status: 'ใช้งานปกติ',
            department: location,
            building: '-', floor: '-', room: '-', holder: '-', updatedAt,
            history: [],
          }
        })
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
  }, [])

  const filtered = useMemo(() => equipment.filter((item) => {
    const term = query.trim().toLocaleLowerCase()
    const matchesQuery = !term || [item.assetCode, item.serial, item.department, item.model, item.building].some((value) => value.toLocaleLowerCase().includes(term))
    return matchesQuery && (typeFilter === 'all' || item.type === typeFilter)
  }), [equipment, query, typeFilter])
  const selected = filtered.find((item) => item.id === selectedId) ?? filtered[0]

  const selectEquipment = (id: string) => { setSelectedId(id); setMoveOpen(false); setMoveForm({ department: '', building: '', floor: '', room: '', holder: '' }) }
  const openMenu = (event: MouseEvent<HTMLElement>, item: Equipment) => { event.stopPropagation(); setMenuAnchor(event.currentTarget); setMenuId(item.id) }
  const closeMenu = () => { setMenuAnchor(null); setMenuId(null) }
  const editEquipment = () => {
    const item = equipment.find((entry) => entry.id === menuId)
    closeMenu()
    if (!item) return
    setEditId(item.id); setAssetForm({ assetCode: item.assetCode, serial: item.serial, type: item.type, model: item.model, department: item.department, building: item.building, floor: item.floor, room: item.room, holder: item.holder }); setDialog('edit')
  }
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
  const handleSaveAsset = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (dialog === 'edit' && editId) {
      setEquipment((items) => items.map((item) => item.id === editId ? { ...item, ...assetForm } : item))
      setNotice('บันทึกการแก้ไขอุปกรณ์แล้ว')
    } else {
      const at = formatNow(); const id = `eq-${Date.now()}`
      const firstEntry: HistoryEntry = { department: assetForm.department, building: assetForm.building, floor: assetForm.floor, room: assetForm.room || 'ไม่ระบุ', holder: assetForm.holder || 'รอระบุ', at, by: 'ธนากร ศรีสุข (IT)' }
      const created: Equipment = { ...assetForm, id, status: 'ใช้งานปกติ', holder: firstEntry.holder, room: firstEntry.room, updatedAt: at, history: [firstEntry] }
      setEquipment((items) => [created, ...items]); setSelectedId(id); setNotice('เพิ่มอุปกรณ์ใหม่แล้ว')
    }
    setDialog(null)
  }
  void handleSaveAsset
  return <>
    <Box className="app-shell">
      <Navbar onAddEquipment={() => setAddFormOpen(true)} />
      <Box component="main" className="workspace">
        <Paper variant="outlined" className="search-panel">
          <Box className="search-row"><TextField fullWidth value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ค้นหารหัสครุภัณฑ์, Serial Number หรือหน่วยงาน" slotProps={{ htmlInput: { 'aria-label': 'ค้นหาอุปกรณ์' }, input: { startAdornment: <InputAdornment position="start"><SearchRounded color="action" /></InputAdornment> } }} />
            <Button variant="text" startIcon={<RestartAltRounded />} onClick={() => { setQuery(''); setTypeFilter('all') }} className="reset-button">ล้างตัวกรอง</Button>
          </Box>
          <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1.5}>
            <Tabs value={typeFilter} onChange={(_, value: string) => setTypeFilter(value)} aria-label="กรองตามประเภทอุปกรณ์" className="type-tabs"><Tab value="all" label="ทั้งหมด" /><Tab value="Notebook" label="Notebook" /><Tab value="All-in-One" label="All-in-One" /></Tabs>
            <Typography variant="body2" color="text.secondary">พบ <b>{filtered.length}</b> รายการ</Typography>
          </Stack>
        </Paper>

        {notice && <Alert severity="success" onClose={() => setNotice('')} className="notice">{notice}</Alert>}
        {deviceError && <Alert severity="error" className="notice">{deviceError}</Alert>}
        {loadingDevices && <Alert severity="info" className="notice">กำลังโหลดข้อมูลจาก SQLite…</Alert>}
        <Box className="content-grid">
          <Tableasset equipment={filtered} selectedId={selected?.id} onSelect={selectEquipment} onOpenMenu={openMenu} />

          {filtered.length === 0 && <Paper variant="outlined" className="no-selection"><DevicesRounded /><Typography variant="h6">ไม่พบอุปกรณ์ที่ค้นหา</Typography><Typography variant="body2" color="text.secondary">ปรับคำค้นหาหรือตัวกรองเพื่อดูรายการ</Typography></Paper>}
        </Box>
      </Box>
    </Box>

    <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}><MenuItem onClick={() => { setStatusId(menuId); setSelectedId(menuId ?? selectedId); closeMenu() }}>ดูสถานะ</MenuItem><MenuItem onClick={editEquipment}>แก้ไขข้อมูล</MenuItem><MenuItem onClick={deleteEquipment} className="delete-menu-item">ลบรายการ</MenuItem></Menu>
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
          onSubmit={(_values) => {
            // เพิ่ม values เข้า state รายการอุปกรณ์ตรงนี้
            setAddFormOpen(false)
          }}
        />
      </DialogContent>
    </Dialog>
  </>
    
}

export default Home
