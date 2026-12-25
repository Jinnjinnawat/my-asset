import { Box, Button, Chip, IconButton, MenuItem, Paper, Stack as MuiStack, TextField, Typography, type SxProps, type Theme } from '@mui/material'
import AddRounded from '@mui/icons-material/AddRounded'
import type { MouseEvent, ReactNode } from 'react'
import MoreHorizRounded from '@mui/icons-material/MoreHorizRounded'
import SearchRounded from '@mui/icons-material/SearchRounded'

type FlexProps = {
  direction?: string | Record<string, string>
  spacing?: number
  gap?: number
  alignItems?: string | Record<string, string>
  justifyContent?: string | Record<string, string>
  sx?: SxProps<Theme>
  children?: ReactNode
  [key: string]: unknown
}

function Stack({ direction = 'column', spacing = 0, gap, alignItems, justifyContent, sx, children, ...props }: FlexProps) {
  const layoutSx = { display: 'flex', flexDirection: direction, gap: gap ?? spacing, alignItems, justifyContent, ...sx as object } as SxProps<Theme>
  return <MuiStack {...props} sx={layoutSx}>{children}</MuiStack>
}

export type HistoryEntry = {
  department: string
  building: string
  floor: string
  room: string
  holder: string
  at: string
  by: string
}

export type Equipment = {
  id: string
  assetCode: string
  serial: string
  type: 'Notebook' | 'All-in-One'
  model: string
  status: 'ใช้งานปกติ' | 'สำรองคลัง IT'
  department: string
  building: string
  floor: string
  room: string
  holder: string
  updatedAt: string
  history: HistoryEntry[]
}

type TableassetsProps = {
  onAddEquipment?: () => void
  deviceTypeFilter: 'all' | Equipment['type']
  onDeviceTypeFilterChange: (value: 'all' | Equipment['type']) => void
  equipment: Equipment[]
  selectedId?: string
  onSelect: (id: string) => void
  onOpenMenu: (event: MouseEvent<HTMLElement>, item: Equipment) => void
}

export function AssetStatusChip({ item }: { item: Equipment }) {
  const stored = item.status === 'สำรองคลัง IT'
  return <Chip size="small" label={item.status} className={`status-chip ${stored ? 'status-warning' : 'status-success'}`} />
}

export default function Tableassets({ equipment, selectedId, onSelect, onOpenMenu, onAddEquipment, deviceTypeFilter, onDeviceTypeFilterChange }: TableassetsProps) {
  return (
    <Paper variant="outlined" className="equipment-panel">
      <Box className="panel-heading" sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <Box>
          <Typography variant="h6" className="section-title">ทะเบียนอุปกรณ์</Typography>
          <Typography variant="body2" color="text.secondary">รายการอุปกรณ์ที่ลงทะเบียนในระบบ</Typography>
        </Box>
        <Chip size="small" label={`${equipment.length} รายการ`} className="count-chip" />
        <TextField select size="small" label="ดูประเภทอุปกรณ์" value={deviceTypeFilter}
          onChange={(event) => onDeviceTypeFilterChange(event.target.value as 'all' | Equipment['type'])}
          sx={{ minWidth: 160 }}>
          <MenuItem value="all">ทั้งหมด</MenuItem>
          <MenuItem value="Notebook">Notebook</MenuItem>
          <MenuItem value="All-in-One">All-in-One</MenuItem>
        </TextField>
        {onAddEquipment && <Button variant="contained" startIcon={<AddRounded />} onClick={onAddEquipment} sx={{ ml: 'auto' }}>เพิ่มอุปกรณ์</Button>}
      </Box>
      {equipment.length === 0 ? (
        <Box className="empty-state">
          <SearchRounded />
          <Typography variant="subtitle1">ไม่พบอุปกรณ์ที่ค้นหา</Typography>
          <Typography variant="body2" color="text.secondary">ลองค้นหาด้วยรหัสครุภัณฑ์หรือชื่อหน่วยงานอื่น</Typography>
        </Box>
      ) : (
        <Box>
          <Box className="desktop-table-wrap">
            <table className="equipment-table">
              <thead><tr><th>รหัสครุภัณฑ์ / Serial Number</th><th>ประเภท / รุ่น</th><th>หน่วยงาน</th><th>อาคาร</th><th>ชั้น</th><th>อัปเดตล่าสุด</th><th aria-label="เมนู" /></tr></thead>
              <tbody>{equipment.map((item) => (
                <tr key={item.id} onClick={() => onSelect(item.id)} className={selectedId === item.id ? 'selected-row' : ''}>
                  <td><Typography className={`asset-code mono ${selectedId === item.id ? 'active-code' : ''}`}>{item.assetCode}</Typography><Typography className="serial mono">SN: {item.serial}</Typography></td>
                  <td><Typography className="table-main">{item.type}</Typography><Typography className="table-secondary">{item.model}</Typography></td>
                  <td><Typography className="table-main">{item.department}</Typography></td>
                  <td><Typography className="table-secondary">{item.building}</Typography></td>
                  <td><Typography className="table-secondary">{item.floor}</Typography></td>
                  <td><Typography className="table-date mono">{item.updatedAt}</Typography></td>
                  <td><IconButton size="small" aria-label={`เมนู ${item.assetCode}`} onClick={(event) => { event.stopPropagation(); onOpenMenu(event, item) }}><MoreHorizRounded /></IconButton></td>
                </tr>
              ))}</tbody>
            </table>
          </Box>
          <Stack className="mobile-list" spacing={1}>
            {equipment.map((item) => (
              <Paper key={item.id} variant="outlined" onClick={() => onSelect(item.id)} className={`equipment-card ${selectedId === item.id ? 'selected-card' : ''}`}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
                  <Box><Typography className="asset-code mono">{item.assetCode}</Typography><Typography className="serial mono">SN: {item.serial}</Typography></Box>
                  <Stack direction="row" gap={0.5} alignItems="center"><AssetStatusChip item={item} /><IconButton size="small" aria-label={`เมนู ${item.assetCode}`} onClick={(event) => { event.stopPropagation(); onOpenMenu(event, item) }}><MoreHorizRounded /></IconButton></Stack>
                </Stack>
                <Typography className="table-main card-department">{item.department}</Typography>
                <Typography className="table-secondary">{item.building} · {item.floor} · {item.room}</Typography>
                <Stack direction="row" justifyContent="space-between" gap={1} className="card-foot"><Typography className="table-secondary">{item.type} · {item.model}</Typography><Typography className="table-date mono">{item.updatedAt}</Typography></Stack>
              </Paper>
            ))}
          </Stack>
        </Box>
      )}
    </Paper>
  )
}
