import { Box, Button, Divider, Paper, Stack as MuiStack, TextField, Typography, type SxProps, type Theme } from '@mui/material'
import LocationOnOutlined from '@mui/icons-material/LocationOnOutlined'
import MoveDownRounded from '@mui/icons-material/MoveDownRounded'
import PersonOutlineRounded from '@mui/icons-material/PersonOutlineRounded'
import type { FormEvent } from 'react'
import { AssetStatusChip, type Equipment, type HistoryEntry } from './Tableassets'

type FlexProps = { direction?: string; alignItems?: string; justifyContent?: string; gap?: number; flexWrap?: string; className?: string; children?: React.ReactNode }
function Stack({ direction = 'column', alignItems, justifyContent, gap, flexWrap, className, children }: FlexProps) {
  return <MuiStack className={className} sx={{ display: 'flex', flexDirection: direction, alignItems, justifyContent, gap, flexWrap } as SxProps<Theme>}>{children}</MuiStack>
}

type MoveForm = Pick<HistoryEntry, 'department' | 'building' | 'floor' | 'room' | 'holder'>

type InspectorPanelProps = {
  item: Equipment
  moveForm: MoveForm
  moveOpen: boolean
  onMoveFormChange: (form: MoveForm) => void
  onToggleMove: () => void
  onMove: (event: FormEvent<HTMLFormElement>) => void
}

export default function InspectorPanel({ item, moveForm, moveOpen, onMoveFormChange, onToggleMove, onMove }: InspectorPanelProps) {
  return <Paper variant="outlined" className="inspector-panel">
    <Box><Stack direction="row" alignItems="center" gap={1}><Typography variant="h6" className="inspector-code mono">{item.assetCode}</Typography><AssetStatusChip item={item} /></Stack><Typography className="serial mono inspector-serial">Serial Number: {item.serial}</Typography><Typography variant="body2" className="inspector-model">{item.type} · {item.model}</Typography></Box>
    <Divider />
    <Box className="location-card"><Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}><Typography className="location-label"><LocationOnOutlined fontSize="small" />ตำแหน่งปัจจุบัน</Typography><Typography className="table-date mono">{item.updatedAt}</Typography></Stack><Typography className="location-department">{item.department}</Typography><Typography variant="body2" color="text.secondary">{item.building} · {item.floor} · {item.room}</Typography><Stack direction="row" alignItems="center" gap={0.75} className="holder-line"><PersonOutlineRounded fontSize="small" /><Typography variant="body2">ผู้รับผิดชอบ: {item.holder}</Typography></Stack></Box>
    <Button fullWidth variant="contained" startIcon={<MoveDownRounded />} onClick={onToggleMove}>{moveOpen ? 'ซ่อนแบบฟอร์มบันทึกย้าย' : 'เปลี่ยนการย้ายตำแหน่ง'}</Button>
    {moveOpen && <Box component="form" onSubmit={onMove} className="move-form"><Typography variant="subtitle2" className="form-heading">ระบุตำแหน่งใหม่</Typography><TextField required size="small" label="หน่วยงานใหม่" value={moveForm.department} onChange={(e) => onMoveFormChange({ ...moveForm, department: e.target.value })} /><Box className="form-two-cols"><TextField required size="small" label="อาคาร" value={moveForm.building} onChange={(e) => onMoveFormChange({ ...moveForm, building: e.target.value })} /><TextField required size="small" label="ชั้น" value={moveForm.floor} onChange={(e) => onMoveFormChange({ ...moveForm, floor: e.target.value })} /><TextField size="small" label="ห้อง" value={moveForm.room} onChange={(e) => onMoveFormChange({ ...moveForm, room: e.target.value })} /><TextField size="small" label="ผู้รับผิดชอบ" value={moveForm.holder} onChange={(e) => onMoveFormChange({ ...moveForm, holder: e.target.value })} /></Box><Box sx={{ display: 'flex', justifyContent: 'flex-end' }}><Button type="submit" variant="contained">ยืนยันการย้าย</Button></Box></Box>}
    <Box className="history-section"><Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="subtitle1" className="section-title">ประวัติตำแหน่ง</Typography><Typography variant="caption" color="text.secondary">{item.history.length} รายการ</Typography></Stack><Box component="ol" className="timeline">{item.history.map((entry, index) => <Box component="li" key={`${entry.at}-${index}`} className="timeline-item"><Box className={`timeline-dot ${index === 0 ? 'latest' : ''}`} /><Box className="timeline-content"><Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1} flexWrap="wrap"><Typography variant="body2" className="timeline-department">{entry.department}</Typography><Typography className="table-date mono">{entry.at}</Typography></Stack><Typography variant="body2" color="text.secondary">{entry.building} · {entry.floor}{entry.room && entry.room !== 'ไม่ระบุ' ? ` · ${entry.room}` : ''}</Typography><Typography variant="caption" color="text.secondary">ผู้รับผิดชอบ: {entry.holder} · บันทึกโดย {entry.by}</Typography></Box></Box>)}</Box></Box>
  </Paper>
}
