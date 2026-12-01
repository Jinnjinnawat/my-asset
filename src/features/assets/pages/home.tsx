import { useMemo, useState, type FormEvent, type MouseEvent, type ReactNode } from 'react'
import {
  Alert, Box, Button, Chip, Dialog, DialogActions,
  DialogContent, DialogTitle, Divider, IconButton, InputAdornment, Menu, MenuItem,
  Paper, Stack as MuiStack, Tab, Tabs, TextField, Typography,
  type SxProps, type Theme,
} from '@mui/material'
import SearchRounded from '@mui/icons-material/SearchRounded'
import DevicesRounded from '@mui/icons-material/DevicesRounded'
import MoreHorizRounded from '@mui/icons-material/MoreHorizRounded'
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined'
import PersonOutlineRounded from '@mui/icons-material/PersonOutlineRounded'
import MoveDownRounded from '@mui/icons-material/MoveDownRounded'
import CloseRounded from '@mui/icons-material/CloseRounded'
import RestartAltRounded from '@mui/icons-material/RestartAltRounded'
import Navbar from '../../../components/Navbar'
import '../../../App.css'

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

type HistoryEntry = { department: string; building: string; floor: string; room: string; holder: string; at: string; by: string }
type Equipment = {
  id: string; assetCode: string; serial: string; type: 'Notebook' | 'All-in-One'; model: string
  status: 'ใช้งานปกติ' | 'สำรองคลัง IT'; department: string; building: string; floor: string
  room: string; holder: string; updatedAt: string; history: HistoryEntry[]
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
  const [equipment, setEquipment] = useState(initialEquipment)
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
  const [notice, setNotice] = useState('')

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
  const deleteEquipment = () => {
    if (!menuId) return
    const remaining = equipment.filter((item) => item.id !== menuId)
    setEquipment(remaining)
    if (selectedId === menuId) setSelectedId(remaining[0]?.id ?? '')
    setNotice('ลบรายการอุปกรณ์แล้ว')
    closeMenu()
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

  return <>
    <Box className="app-shell">
      <Navbar onAddEquipment={() => { setAssetForm(emptyForm); setDialog('add') }} />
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
        <Box className="content-grid">
          <Paper variant="outlined" className="equipment-panel">
            <Box className="panel-heading"><Box><Typography variant="h6" className="section-title">ทะเบียนอุปกรณ์</Typography><Typography variant="body2" color="text.secondary">รายการอุปกรณ์ที่ลงทะเบียนในระบบ</Typography></Box><Chip size="small" label={`${filtered.length} รายการ`} className="count-chip" /></Box>
            {filtered.length === 0 ? <Box className="empty-state"><SearchRounded /><Typography variant="subtitle1">ไม่พบอุปกรณ์ที่ค้นหา</Typography><Typography variant="body2" color="text.secondary">ลองค้นหาด้วยรหัสครุภัณฑ์หรือชื่อหน่วยงานอื่น</Typography></Box> : <Box>
              <Box className="desktop-table-wrap"><table className="equipment-table"><thead><tr><th>รหัสครุภัณฑ์ / Serial Number</th><th>ประเภท / รุ่น</th><th>ตำแหน่งปัจจุบัน</th><th>อัปเดตล่าสุด</th><th aria-label="เมนู" /></tr></thead><tbody>{filtered.map((item) => <tr key={item.id} onClick={() => selectEquipment(item.id)} className={selected?.id === item.id ? 'selected-row' : ''}>
                <td><Typography className={`asset-code mono ${selected?.id === item.id ? 'active-code' : ''}`}>{item.assetCode}</Typography><Typography className="serial mono">SN: {item.serial}</Typography></td>
                <td><Typography className="table-main">{item.type}</Typography><Typography className="table-secondary">{item.model}</Typography></td>
                <td><Typography className="table-main">{item.department}</Typography><Typography className="table-secondary">{item.building} · {item.floor} · {item.room}</Typography></td>
                <td><Typography className="table-date mono">{item.updatedAt}</Typography></td>
                <td><IconButton size="small" aria-label={`เมนู ${item.assetCode}`} onClick={(event) => openMenu(event, item)}><MoreHorizRounded /></IconButton></td>
              </tr>)}</tbody></table></Box>
              <Stack className="mobile-list" spacing={1}>{filtered.map((item) => <Paper key={item.id} variant="outlined" onClick={() => selectEquipment(item.id)} className={`equipment-card ${selected?.id === item.id ? 'selected-card' : ''}`}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}><Box><Typography className="asset-code mono">{item.assetCode}</Typography><Typography className="serial mono">SN: {item.serial}</Typography></Box><Stack direction="row" gap={0.5} alignItems="center"><StatusChip item={item} /><IconButton size="small" aria-label={`เมนู ${item.assetCode}`} onClick={(event) => openMenu(event, item)}><MoreHorizRounded /></IconButton></Stack></Stack>
                <Typography className="table-main card-department">{item.department}</Typography><Typography className="table-secondary">{item.building} · {item.floor} · {item.room}</Typography><Stack direction="row" justifyContent="space-between" gap={1} className="card-foot"><Typography className="table-secondary">{item.type} · {item.model}</Typography><Typography className="table-date mono">{item.updatedAt}</Typography></Stack>
              </Paper>)}</Stack>
            </Box>}
          </Paper>

          {selected ? <Paper variant="outlined" className="inspector-panel">
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}><Box><Stack direction="row" alignItems="center" flexWrap="wrap" gap={1}><Typography variant="h6" className="inspector-code mono">{selected.assetCode}</Typography><StatusChip item={selected} /></Stack><Typography className="serial mono inspector-serial">Serial Number: {selected.serial}</Typography><Typography variant="body2" className="inspector-model">{selected.type} · {selected.model}</Typography></Box><IconButton className="inspector-menu" aria-label="เมนูอุปกรณ์" onClick={(event) => openMenu(event, selected)}><MoreHorizRounded /></IconButton></Stack>
            <Divider />
            <Box className="location-card"><Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}><Typography className="location-label"><LocationOnOutlined fontSize="small" />ตำแหน่งปัจจุบัน</Typography><Typography className="table-date mono">{selected.updatedAt}</Typography></Stack><Typography className="location-department">{selected.department}</Typography><Typography variant="body2" color="text.secondary">{selected.building} · {selected.floor} · {selected.room}</Typography><Stack direction="row" alignItems="center" gap={0.75} className="holder-line"><PersonOutlineRounded fontSize="small" /><Typography variant="body2">ผู้รับผิดชอบ: {selected.holder}</Typography></Stack></Box>
            <Button fullWidth variant="contained" startIcon={<MoveDownRounded />} onClick={() => setMoveOpen((open) => !open)}>{moveOpen ? 'ซ่อนแบบฟอร์มบันทึกย้าย' : 'บันทึกการย้ายตำแหน่ง'}</Button>
            {moveOpen && <Box component="form" onSubmit={handleMove} className="move-form"><Typography variant="subtitle2" className="form-heading">ระบุตำแหน่งใหม่</Typography><TextField required size="small" label="หน่วยงานใหม่" placeholder="เช่น หอผู้ป่วยใน 6B" value={moveForm.department} onChange={(e) => setMoveForm({ ...moveForm, department: e.target.value })} />
              <Box className="form-two-cols"><TextField required size="small" label="อาคาร" value={moveForm.building} onChange={(e) => setMoveForm({ ...moveForm, building: e.target.value })} /><TextField required size="small" label="ชั้น" value={moveForm.floor} onChange={(e) => setMoveForm({ ...moveForm, floor: e.target.value })} /><TextField size="small" label="ห้อง" value={moveForm.room} onChange={(e) => setMoveForm({ ...moveForm, room: e.target.value })} /><TextField size="small" label="ผู้รับผิดชอบ" value={moveForm.holder} onChange={(e) => setMoveForm({ ...moveForm, holder: e.target.value })} /></Box>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'stretch', sm: 'center' }} gap={1}><Typography variant="caption" color="text.secondary">ระบบบันทึกวันและเวลาปัจจุบันอัตโนมัติ</Typography><Button type="submit" variant="contained">ยืนยันการย้าย</Button></Stack>
            </Box>}
            <Box className="history-section"><Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="subtitle1" className="section-title">ประวัติตำแหน่ง</Typography><Typography variant="caption" color="text.secondary">{selected.history.length} รายการ</Typography></Stack>
              <Box component="ol" className="timeline">{selected.history.map((entry, index) => <Box component="li" key={`${entry.at}-${index}`} className="timeline-item"><Box className={`timeline-dot ${index === 0 ? 'latest' : ''}`} /><Box className="timeline-content"><Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1} flexWrap="wrap"><Typography variant="body2" className="timeline-department">{entry.department}</Typography><Typography className="table-date mono">{entry.at}</Typography></Stack><Typography variant="body2" color="text.secondary">{entry.building} · {entry.floor}{entry.room && entry.room !== 'ไม่ระบุ' ? ` · ${entry.room}` : ''}</Typography><Typography variant="caption" color="text.secondary">ผู้รับผิดชอบ: {entry.holder} · บันทึกโดย {entry.by}</Typography></Box></Box>)}</Box>
            </Box>
          </Paper> : <Paper variant="outlined" className="no-selection"><DevicesRounded /><Typography variant="h6">เลือกอุปกรณ์เพื่อดูรายละเอียด</Typography><Typography variant="body2" color="text.secondary">รายละเอียดตำแหน่งและประวัติการย้ายจะแสดงที่นี่</Typography></Paper>}
        </Box>
      </Box>
    </Box>

    <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}><MenuItem onClick={editEquipment}>แก้ไขข้อมูล</MenuItem><MenuItem onClick={deleteEquipment} className="delete-menu-item">ลบรายการ</MenuItem></Menu>
    <Dialog open={Boolean(dialog)} onClose={() => setDialog(null)} fullWidth maxWidth="sm"><Box component="form" onSubmit={handleSaveAsset}><DialogTitle className="dialog-title">{dialog === 'edit' ? 'แก้ไขข้อมูลอุปกรณ์' : 'เพิ่มอุปกรณ์ใหม่'}<IconButton onClick={() => setDialog(null)} aria-label="ปิด" className="dialog-close"><CloseRounded /></IconButton></DialogTitle><DialogContent className="dialog-content"><Stack spacing={2} sx={{ pt: 1 }}><Box className="form-two-cols"><TextField required label="รหัสครุภัณฑ์" value={assetForm.assetCode} onChange={(e) => setAssetForm({ ...assetForm, assetCode: e.target.value })} /><TextField required label="Serial Number" value={assetForm.serial} onChange={(e) => setAssetForm({ ...assetForm, serial: e.target.value })} /><TextField select label="ประเภท" value={assetForm.type} onChange={(e) => setAssetForm({ ...assetForm, type: e.target.value as Equipment['type'] })}><MenuItem value="Notebook">Notebook</MenuItem><MenuItem value="All-in-One">All-in-One</MenuItem></TextField><TextField required label="รุ่น" value={assetForm.model} onChange={(e) => setAssetForm({ ...assetForm, model: e.target.value })} /><TextField required label="หน่วยงาน" value={assetForm.department} onChange={(e) => setAssetForm({ ...assetForm, department: e.target.value })} /><TextField required label="อาคาร" value={assetForm.building} onChange={(e) => setAssetForm({ ...assetForm, building: e.target.value })} /><TextField required label="ชั้น" value={assetForm.floor} onChange={(e) => setAssetForm({ ...assetForm, floor: e.target.value })} /><TextField label="ห้อง" value={assetForm.room} onChange={(e) => setAssetForm({ ...assetForm, room: e.target.value })} /></Box><TextField label="ผู้รับผิดชอบ" value={assetForm.holder} onChange={(e) => setAssetForm({ ...assetForm, holder: e.target.value })} /></Stack></DialogContent><DialogActions className="dialog-actions"><Button onClick={() => setDialog(null)} color="inherit">ยกเลิก</Button><Button type="submit" variant="contained">{dialog === 'edit' ? 'บันทึกข้อมูล' : 'เพิ่มอุปกรณ์'}</Button></DialogActions></Box></Dialog>
    </>
}

function StatusChip({ item }: { item: Equipment }) {
  const stored = item.status === 'สำรองคลัง IT'
  return <Chip size="small" label={item.status} className={`status-chip ${stored ? 'status-warning' : 'status-success'}`} />
}

export default Home
