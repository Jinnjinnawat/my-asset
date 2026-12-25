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
import Navbar, { type NavbarTab } from '../../../components/Navbar'
import BlogPage from './BlogPage'
import '../../../App.css'
import AddFrom, { type AddFromValues } from '../components/AddFrom'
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
type Contract = {
  contract_id: string | number
  contract_number: string
  vendor_name: string
  start_date: string
  end_date: string
}
type LocationHistory = {
  history_id: string | number
  device_id: string
  location_id: string | number
  department_snapshot: string
  building_snapshot: string
  floor_snapshot: string | number
  recorded_at: string
}
function Home() {
  const [navbarTab, setNavbarTab] = useState<NavbarTab>('registry')
  const [locationHistory, setLocationHistory] = useState<LocationHistory[]>([])
  const [historyError, setHistoryError] = useState('')
  const [locations, setLocations] = useState<Location[]>([])
  const [contracts, setContracts] = useState<Contract[]>([])
  const [contractError, setContractError] = useState('')
  const [contractAnchor, setContractAnchor] = useState<HTMLElement | null>(null)
  const [contractDraft, setContractDraft] = useState<Contract | null>(null)
  const [contractAction, setContractAction] = useState<'add' | 'edit' | 'delete' | null>(null)
  const [contractActionError, setContractActionError] = useState('')
  const [contractBusy, setContractBusy] = useState(false)
  const [locationAnchor, setLocationAnchor] = useState<HTMLElement | null>(null)
  const [locationAction, setLocationAction] = useState<'add' | 'edit' | 'delete' | null>(null)
  const [locationDraft, setLocationDraft] = useState<Location | null>(null)
  const [locationError, setLocationError] = useState('')
  const [locationBusy, setLocationBusy] = useState(false)
  const [addFormOpen, setAddFormOpen] = useState(false)
  const [equipment, setEquipment] = useState<Equipment[]>([])
  const [loadingDevices, setLoadingDevices] = useState(true)
  const [deviceError, setDeviceError] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('equipment')
  const [deviceTypeFilter, setDeviceTypeFilter] = useState<'all' | Equipment['type']>('all')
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
    return matchesQuery && (deviceTypeFilter === 'all' || item.type === deviceTypeFilter)
  }), [equipment, query, deviceTypeFilter])
  const filteredLocations = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    return locations.filter((location) =>
      !term || [location.location_id, location.department, location.building, location.floor]
        .some((value) => String(value ?? '').toLocaleLowerCase().includes(term)),
    )
  }, [locations, query])
  useEffect(() => {
    if (typeFilter !== 'contracts') return
    const controller = new AbortController()
    fetch('/api/Contracts', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('โหลดข้อมูลสัญญาไม่สำเร็จ')
        const data: unknown = await response.json()
        if (!Array.isArray(data)) throw new Error('รูปแบบข้อมูลสัญญาไม่ถูกต้อง')
        setContracts(data as Contract[])
        setContractError('')
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setContractError(error instanceof Error ? error.message : 'เชื่อมต่อ API ไม่สำเร็จ')
      })
    return () => controller.abort()
  }, [typeFilter])
  const filteredContracts = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    return contracts.filter((contract) => !term ||
      [contract.contract_id, contract.contract_number, contract.vendor_name, contract.start_date, contract.end_date]
        .some((value) => String(value ?? '').toLocaleLowerCase().includes(term)))
  }, [contracts, query])
  useEffect(() => {
    if (typeFilter !== 'history' && !statusId) return
    const controller = new AbortController()
    fetch('/api/LocationHistory', { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('โหลดประวัติสถานที่ไม่สำเร็จ')
        const data: unknown = await response.json()
        if (!Array.isArray(data)) throw new Error('รูปแบบประวัติสถานที่ไม่ถูกต้อง')
        setLocationHistory(data as LocationHistory[])
        setHistoryError('')
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setHistoryError(error instanceof Error ? error.message : 'เชื่อมต่อ API ไม่สำเร็จ')
      })
    return () => controller.abort()
  }, [typeFilter, statusId])
  const filteredHistory = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    return locationHistory.filter((entry) => !term ||
      [entry.history_id, entry.device_id, entry.location_id, entry.department_snapshot,
        entry.building_snapshot, entry.floor_snapshot, entry.recorded_at]
        .some((value) => String(value ?? '').toLocaleLowerCase().includes(term)))
  }, [locationHistory, query])
  const selected = filtered.find((item) => item.id === selectedId) ?? filtered[0]

  const openAddContract = () => {
    setContractDraft({ contract_id: '', contract_number: '', vendor_name: '', start_date: '', end_date: '' })
    setContractActionError('')
    setContractAction('add')
  }

  const saveContractAction = async () => {
    if (!contractDraft || !contractAction || contractBusy) return
    setContractBusy(true)
    setContractActionError('')
    try {
      const response = await fetch(contractAction === 'add' ? '/api/contracts' : '/api/contracts/' + encodeURIComponent(contractDraft.contract_id), {
        method: contractAction === 'add' ? 'POST' : contractAction === 'edit' ? 'PUT' : 'DELETE',
        ...(contractAction !== 'delete' ? {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(contractDraft),
        } : {}),
      })
      const body = await response.json() as Contract & { error?: string }
      if (!response.ok) throw new Error(body.error || 'ดำเนินการไม่สำเร็จ')
      setContracts((items) => contractAction === 'add' ? [...items, body] : contractAction === 'delete'
        ? items.filter((item) => String(item.contract_id) !== String(contractDraft.contract_id))
        : items.map((item) => String(item.contract_id) === String(contractDraft.contract_id) ? body : item))
      setNotice(contractAction === 'add' ? 'เพิ่มสัญญาแล้ว' : contractAction === 'delete' ? 'ลบสัญญาแล้ว' : 'แก้ไขสัญญาแล้ว')
      setContractAction(null)
      setContractDraft(null)
    } catch (error: unknown) {
      setContractActionError(error instanceof Error ? error.message : 'เชื่อมต่อ API ไม่สำเร็จ')
    } finally {
      setContractBusy(false)
    }
  }

  const openLocationMenu = (event: MouseEvent<HTMLElement>, location: Location) => {
    setLocationDraft({ ...location })
    setLocationAnchor(event.currentTarget)
    setLocationError('')
  }
  const openAddLocation = () => {
    setLocationDraft({ location_id: '', department: '', building: '', floor: '' })
    setLocationError('')
    setLocationAction('add')
  }
  const saveLocationAction = async () => {
    if (!locationDraft || !locationAction || locationBusy) return
    setLocationBusy(true)
    setLocationError('')
    try {
      const response = await fetch(locationAction === 'add' ? '/api/locations' : '/api/locations/' + encodeURIComponent(locationDraft.location_id), {
        method: locationAction === 'add' ? 'POST' : locationAction === 'edit' ? 'PUT' : 'DELETE',
        ...(locationAction !== 'delete' ? {
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...locationDraft, floor: String(locationDraft.floor) }),
        } : {}),
      })
      const body = await response.json() as Location & { error?: string }
      if (!response.ok) throw new Error(body.error || 'ดำเนินการไม่สำเร็จ')
      setLocations((items) => locationAction === 'add' ? [...items, body] : locationAction === 'delete'
        ? items.filter((item) => String(item.location_id) !== String(locationDraft.location_id))
        : items.map((item) => String(item.location_id) === String(locationDraft.location_id) ? body : item))
      setNotice(locationAction === 'add' ? 'เพิ่มสถานที่แล้ว' : locationAction === 'delete' ? 'ลบสถานที่แล้ว' : 'แก้ไขสถานที่แล้ว')
      setLocationAction(null)
      setLocationDraft(null)
    } catch (error: unknown) {
      setLocationError(error instanceof Error ? error.message : 'เชื่อมต่อ API ไม่สำเร็จ')
    } finally {
      setLocationBusy(false)
    }
  }

  const selectEquipment = (id: string) => { setSelectedId(id); setMoveOpen(false); setMoveForm({ department: '', building: '', floor: '', room: '', holder: '' }) }
  const addEquipment = async (values: AddFromValues) => {
    const response = await fetch('/api/device', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    const body = await response.json() as AddFromValues & { error?: string; current_location_updated_at: string }
    if (!response.ok) throw new Error(body.error || 'เพิ่มอุปกรณ์ไม่สำเร็จ')
    const location = locations.find((item) => String(item.location_id) === String(body.current_location_id))
    const item: Equipment = {
      id: body.device_id, assetCode: body.device_id, serial: body.serial_number,
      type: body.device_type, model: body.device_type, status: 'ใช้งานปกติ',
      department: location?.department ?? 'ไม่ระบุหน่วยงาน', building: location?.building ?? '-',
      floor: String(location?.floor ?? '-'), room: '-', holder: '-',
      updatedAt: body.current_location_updated_at, history: [],
    }
    setEquipment((items) => [...items, item])
    setSelectedId(item.id)
    setTypeFilter('equipment')
    setDeviceTypeFilter('all')
    setQuery('')
    setAddFormOpen(false)
    setNotice('เพิ่มอุปกรณ์แล้ว')
  }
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
      <Navbar activeTab={navbarTab} onTabChange={setNavbarTab} />
      {navbarTab === 'registry' ? (
      <Box component="main" className="workspace">
        <Paper variant="outlined" className="search-panel">
          <Box className="search-row"><TextField fullWidth value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ค้นหารหัสครุภัณฑ์, Serial Number หรือหน่วยงาน" slotProps={{ htmlInput: { 'aria-label': 'ค้นหาอุปกรณ์' }, input: { startAdornment: <InputAdornment position="start"><SearchRounded color="action" /></InputAdornment> } }} />
            <Button variant="text" startIcon={<RestartAltRounded />} onClick={() => { setQuery(''); setTypeFilter('equipment'); setDeviceTypeFilter('all') }} className="reset-button">ล้างตัวกรอง</Button>
          </Box>
          <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1.5}>
            <Tabs value={typeFilter} onChange={(_, value: string) => setTypeFilter(value)} aria-label="กรองรายการ" className="type-tabs"><Tab value="equipment" label="Notebook / All-in-One" /><Tab value="locations" label="Locations" /><Tab value="contracts" label="Contracts" /><Tab value="history" label="Location History" /></Tabs>
            <Typography variant="body2" color="text.secondary">พบ <b>{typeFilter === 'history' ? filteredHistory.length : typeFilter === 'locations' ? filteredLocations.length : typeFilter === 'contracts' ? filteredContracts.length : filtered.length}</b> รายการ</Typography>
          </Stack>
        </Paper>

        {notice && <Alert severity="success" onClose={() => setNotice('')} className="notice">{notice}</Alert>}
        {deviceError && <Alert severity="error" className="notice">{deviceError}</Alert>}
        {loadingDevices && <Alert severity="info" className="notice">กำลังโหลดข้อมูลจาก SQLite…</Alert>}
        <Box className="content-grid">
          {typeFilter === 'history' ? (
            <Paper variant="outlined" className="equipment-panel">
              <Box className="panel-heading"><Typography variant="h6" className="section-title">ประวัติสถานที่</Typography></Box>
              {historyError && <Alert severity="error">{historyError}</Alert>}
              <Box sx={{ overflowX: 'auto' }}>
                <table className="equipment-table">
                  <thead><tr><th>History ID</th><th>รหัสอุปกรณ์</th><th>Location ID</th><th>หน่วยงาน</th><th>อาคาร</th><th>ชั้น</th><th>วันที่บันทึก</th></tr></thead>
                  <tbody>{filteredHistory.map((entry) => (
                    <tr key={entry.history_id}>
                      <td>{entry.history_id}</td><td>{entry.device_id}</td><td>{entry.location_id}</td>
                      <td>{entry.department_snapshot}</td><td>{entry.building_snapshot}</td>
                      <td>{entry.floor_snapshot}</td><td>{entry.recorded_at}</td>
                    </tr>
                  ))}</tbody>
                </table>
                {!historyError && filteredHistory.length === 0 && <Typography sx={{ p: 2 }}>ไม่พบประวัติสถานที่</Typography>}
              </Box>
            </Paper>
          ) : typeFilter === 'contracts' ? (
            <Paper variant="outlined" className="equipment-panel">
              <Box className="panel-heading" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                <Typography variant="h6" className="section-title">สัญญา</Typography>
                <Button variant="contained" onClick={openAddContract}>เพิ่มสัญญา</Button>
              </Box>
              {contractError && <Alert severity="error">{contractError}</Alert>}
              <Box sx={{ overflowX: 'auto' }}>
                <table className="equipment-table">
                  <thead><tr><th>Contract ID</th><th>เลขที่สัญญา</th><th>ผู้ขาย</th><th>วันเริ่มสัญญา</th><th>วันสิ้นสุดสัญญา</th><th aria-label="เมนู" /></tr></thead>
                  <tbody>{filteredContracts.map((contract) => (
                    <tr key={contract.contract_id}>
                      <td>{contract.contract_id}</td><td>{contract.contract_number}</td><td>{contract.vendor_name}</td>
                      <td>{contract.start_date}</td><td>{contract.end_date}</td>
                      <td><IconButton size="small" aria-label={'เมนูสัญญา ' + contract.contract_id} onClick={(event) => {
                        setContractDraft({ ...contract }); setContractActionError(''); setContractAnchor(event.currentTarget)
                      }}><MoreHorizRounded /></IconButton></td>
                    </tr>
                  ))}</tbody>
                </table>
                {!contractError && filteredContracts.length === 0 && <Typography sx={{ p: 2 }}>ไม่พบข้อมูลสัญญา</Typography>}
              </Box>
            </Paper>
          ) : typeFilter === 'locations' ? (
            <Paper variant="outlined" className="equipment-panel">
              <Box className="panel-heading" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                <Typography variant="h6" className="section-title">สถานที่</Typography>
                <Button variant="contained" onClick={openAddLocation}>เพิ่มสถานที่</Button>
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
          ) : !loadingDevices && !deviceError && <Tableassets equipment={filtered} selectedId={selected?.id} onSelect={selectEquipment} onOpenMenu={openMenu} onAddEquipment={() => setAddFormOpen(true)} deviceTypeFilter={deviceTypeFilter} onDeviceTypeFilterChange={setDeviceTypeFilter} />}

          {typeFilter === 'equipment' && filtered.length === 0 && <Paper variant="outlined" className="no-selection"><DevicesRounded /><Typography variant="h6">ไม่พบอุปกรณ์ที่ค้นหา</Typography><Typography variant="body2" color="text.secondary">ปรับคำค้นหาหรือตัวกรองเพื่อดูรายการ</Typography></Paper>}
        </Box>
      </Box>
      ) : <BlogPage />}
    </Box>

    <Menu anchorEl={contractAnchor} open={Boolean(contractAnchor)} onClose={() => setContractAnchor(null)}>
      <MenuItem onClick={() => { setContractAnchor(null); setContractAction('edit') }}>แก้ไข</MenuItem>
      <MenuItem onClick={() => { setContractAnchor(null); setContractAction('delete') }} className="delete-menu-item">ลบ</MenuItem>
    </Menu>
    <Dialog open={Boolean(contractAction && contractDraft)} onClose={() => { if (!contractBusy) setContractAction(null) }} fullWidth maxWidth="xs">
      <DialogTitle>{contractAction === 'add' ? 'เพิ่มสัญญา' : contractAction === 'edit' ? 'แก้ไขสัญญา' : 'ยืนยันการลบสัญญา'}</DialogTitle>
      <DialogContent>
        {contractDraft && (contractAction !== 'delete' ? (
          <Stack gap={2} sx={{ pt: 1 }}>
            <TextField label="Contract ID" value={contractDraft.contract_id} disabled={contractAction === 'edit'} onChange={(event) => setContractDraft({ ...contractDraft, contract_id: event.target.value })} />
            <TextField label="เลขที่สัญญา" value={contractDraft.contract_number} onChange={(event) => setContractDraft({ ...contractDraft, contract_number: event.target.value })} />
            <TextField label="ผู้ขาย" value={contractDraft.vendor_name} onChange={(event) => setContractDraft({ ...contractDraft, vendor_name: event.target.value })} />
            <TextField label="วันเริ่มสัญญา" value={contractDraft.start_date} onChange={(event) => setContractDraft({ ...contractDraft, start_date: event.target.value })} />
            <TextField label="วันสิ้นสุดสัญญา" value={contractDraft.end_date} onChange={(event) => setContractDraft({ ...contractDraft, end_date: event.target.value })} />
          </Stack>
        ) : <Typography>ต้องการลบสัญญา {contractDraft.contract_number} ใช่หรือไม่</Typography>)}
        {contractActionError && <Alert severity="error" sx={{ mt: 2 }}>{contractActionError}</Alert>}
      </DialogContent>
      <DialogActions>
        <Button disabled={contractBusy} onClick={() => setContractAction(null)}>ยกเลิก</Button>
        <Button disabled={contractBusy} variant="contained" color={contractAction === 'delete' ? 'error' : 'primary'} onClick={saveContractAction}>
          {contractAction === 'delete' ? 'ยืนยันการลบ' : contractAction === 'add' ? 'เพิ่มสัญญา' : 'บันทึก'}
        </Button>
      </DialogActions>
    </Dialog>
    <Menu anchorEl={locationAnchor} open={Boolean(locationAnchor)} onClose={() => setLocationAnchor(null)}>
      <MenuItem onClick={() => { setLocationAnchor(null); setLocationAction('edit') }}>แก้ไข</MenuItem>
      <MenuItem onClick={() => { setLocationAnchor(null); setLocationAction('delete') }} className="delete-menu-item">ลบ</MenuItem>
    </Menu>
    <Dialog open={Boolean(locationAction && locationDraft)} onClose={() => { if (!locationBusy) setLocationAction(null) }} fullWidth maxWidth="xs">
      <DialogTitle>{locationAction === 'add' ? 'เพิ่มสถานที่' : locationAction === 'edit' ? 'แก้ไขสถานที่' : 'ยืนยันการลบสถานที่'}</DialogTitle>
      <DialogContent>
        {locationDraft && (locationAction !== 'delete' ? (
          <Stack gap={2} sx={{ pt: 1 }}>
            <TextField label="Location ID" value={locationDraft.location_id} disabled={locationAction === 'edit'} onChange={(event) => setLocationDraft({ ...locationDraft, location_id: event.target.value })} />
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
          {locationAction === 'delete' ? 'ยืนยันการลบ' : locationAction === 'add' ? 'เพิ่มสถานที่' : 'บันทึก'}
        </Button>
      </DialogActions>
    </Dialog>
    <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={closeMenu} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}><MenuItem onClick={() => { setStatusId(menuId); setSelectedId(menuId ?? selectedId); closeMenu() }}>ดูสถานะ</MenuItem><MenuItem onClick={deleteEquipment} className="delete-menu-item">ลบรายการ</MenuItem></Menu>
    <Dialog open={Boolean(statusId)} onClose={() => { setStatusId(null); setMoveOpen(false) }} fullWidth maxWidth="md">
      <DialogTitle>สถานะและประวัติตำแหน่ง</DialogTitle>
      <DialogContent dividers>
        {equipment.find((item) => item.id === statusId) && <InspectorPanel
          item={{
            ...equipment.find((item) => item.id === statusId)!,
            history: locationHistory
              .filter((entry) => String(entry.device_id) === String(statusId))
              .sort((a, b) => (Date.parse(b.recorded_at) || 0) - (Date.parse(a.recorded_at) || 0))
              .map((entry) => ({
                department: entry.department_snapshot ?? '-',
                building: entry.building_snapshot ?? '-',
                floor: String(entry.floor_snapshot ?? '-'),
                room: '', holder: '-', at: entry.recorded_at ?? '-', by: '-',
              })),
          }}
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
          locations={locations}
          onClose={() => setAddFormOpen(false)}
          onSubmit={addEquipment}
        />
      </DialogContent>
    </Dialog>
  </>
    
}

export default Home
