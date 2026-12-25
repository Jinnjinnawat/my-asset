import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
  IconButton, InputAdornment, Paper, TextField, Typography,
} from '@mui/material'
import SearchRounded from '@mui/icons-material/SearchRounded'
import ArticleOutlined from '@mui/icons-material/ArticleOutlined'
import EditOutlined from '@mui/icons-material/EditOutlined'
import CloseRounded from '@mui/icons-material/CloseRounded'
import AddRounded from '@mui/icons-material/AddRounded'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import LaptopMacOutlined from '@mui/icons-material/LaptopMacOutlined'
import WarningAmberRounded from '@mui/icons-material/WarningAmberRounded'
import ReportProblemOutlined from '@mui/icons-material/ReportProblemOutlined'
import TroubleshootRounded from '@mui/icons-material/TroubleshootRounded'
import BuildOutlined from '@mui/icons-material/BuildOutlined'
import PhotoLibraryOutlined from '@mui/icons-material/PhotoLibraryOutlined'
import AddPhotoAlternateOutlined from '@mui/icons-material/AddPhotoAlternateOutlined'

type ArticleImage = {
  file_path: string
  caption: string
}

type Article = {
  id: string
  title: string
  device_model: string
  symptoms: string
  cause: string
  solution: string[]
  warnings: string
  author_name: string
  updated_by_name: string
  author_id?: string
  updated_by?: string
  created_at: string
  updated_at: string
  images: ArticleImage[]
}

const author = 'ธนากร ศรีสุข (IT)'
const surfaceBorder = '#e4beb9'
const secondaryText = '#5b403d'
const primary = '#93000b'
const panelSx = { borderColor: surfaceBorder, borderRadius: '12px', boxShadow: 'none' }

function formatDate() {
  const date = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear() + 543} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function fromApiArticle(value: unknown): Article | null {
  if (!value || typeof value !== 'object') return null
  const row = value as Record<string, unknown>
  if (row.id == null || typeof row.title !== 'string') return null
  const text = (key: string) => row[key] == null ? '' : String(row[key])
  return {
    id: String(row.id), title: row.title, device_model: text('device_model'),
    symptoms: text('symptoms'), cause: text('cause'),
    solution: text('solution').split(/\r?\n/).map((step) => step.trim()).filter(Boolean),
    warnings: text('warnings'),
    author_name: text('author_id') ? `รหัสผู้เขียน ${text('author_id')}` : 'ไม่ระบุ',
    updated_by_name: text('updated_by') ? `รหัสผู้แก้ไข ${text('updated_by')}` : 'ไม่ระบุ',
    author_id: text('author_id'), updated_by: text('updated_by'),
    created_at: text('created_at'), updated_at: text('updated_at'),
    images: Array.isArray(row.images) ? row.images.filter((image: ArticleImage) =>
      image && typeof image.file_path === 'string').map((image: ArticleImage) => ({
        file_path: image.file_path, caption: typeof image.caption === 'string' ? image.caption : '',
      })) : [],
  }
}

function safeImagePath(path: string) {
  return /^(https?:\/\/|\/(?!\/)|\.\.?\/)/i.test(path) ? path : undefined
}

function ArticleEditor({ article, onClose, onSave }: {
  article: Article | null
  onClose: () => void
  onSave: (article: Article) => Promise<boolean>
}) {
  const [title, setTitle] = useState(article?.title ?? '')
  const [model, setModel] = useState(article?.device_model ?? '')
  const [symptoms, setSymptoms] = useState(article?.symptoms ?? '')
  const [cause, setCause] = useState(article?.cause ?? '')
  const [solution, setSolution] = useState(article?.solution.join('\n') ?? '')
  const [warnings, setWarnings] = useState(article?.warnings ?? '')
  const [images, setImages] = useState<ArticleImage[]>(article?.images.length ? article.images.map((image) => ({ ...image })) : [{ file_path: '', caption: '' }])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const steps = solution.split('\n').map((step) => step.replace(/^\s*\d+[.)]\s*/, '').trim()).filter(Boolean)
    if (![title, model, symptoms, cause].every((value) => value.trim()) || !steps.length) {
      setError('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน')
      return
    }
    const attachments = images.filter((image) => image.file_path.trim()).map((image) => ({
      file_path: image.file_path.trim(), caption: image.caption.trim(),
    }))
    if (attachments.some((image) => !safeImagePath(image.file_path))) {
      setError('กรุณาระบุ URL รูปภาพแบบ http(s) หรือพาธรูปภาพที่ขึ้นต้นด้วย / หรือ ./')
      return
    }
    const now = formatDate()
    setSaving(true)
    const saved = await onSave({
      id: article?.id ?? crypto.randomUUID(), title: title.trim(), device_model: model.trim(),
      symptoms: symptoms.trim(), cause: cause.trim(), solution: steps, warnings: warnings.trim(),
      author_name: article?.author_name ?? author, updated_by_name: author,
      author_id: article?.author_id, updated_by: article?.updated_by,
      created_at: article?.created_at ?? now, updated_at: now, images: attachments,
    })
    setSaving(false)
    if (!saved) setError('บันทึกบทความไม่สำเร็จ กรุณาตรวจสอบ API แล้วลองอีกครั้ง')
  }

  const updateImage = (index: number, field: keyof ArticleImage, value: string) =>
    setImages((items) => items.map((image, i) => i === index ? { ...image, [field]: value } : image))

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md" aria-labelledby="article-editor-title"
      slotProps={{ paper: { sx: { borderRadius: '16px', border: `1px solid ${surfaceBorder}` } } }}>
      <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <DialogTitle id="article-editor-title" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid', borderColor: 'divider', fontSize: 20, fontWeight: 600 }}>
          {article ? 'แก้ไขบทความความรู้การซ่อม' : 'เขียนบทความความรู้การซ่อม'}
          <IconButton aria-label="ปิดหน้าต่าง" onClick={onClose}><CloseRounded /></IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '20px !important' }}>
          <TextField required size="small" label="ชื่อบทความ" placeholder="เช่น แก้ไขพัดลมระบายความร้อนเสียงดัง" value={title} onChange={(e) => setTitle(e.target.value)} />
          <TextField required size="small" label="รุ่นอุปกรณ์ (กรอกเป็นข้อความ)" placeholder="เช่น Dell Latitude 5440" value={model} onChange={(e) => setModel(e.target.value)} />
          <TextField required multiline minRows={2} size="small" label="อาการเสีย" value={symptoms} onChange={(e) => setSymptoms(e.target.value)} />
          <TextField required multiline minRows={2} size="small" label="สาเหตุที่พบ" value={cause} onChange={(e) => setCause(e.target.value)} />
          <TextField required multiline minRows={4} size="small" label="ขั้นตอนการแก้ไข (แยกบรรทัดละ 1 ขั้นตอน)" value={solution} onChange={(e) => setSolution(e.target.value)} />
          <TextField size="small" label="คำเตือน / ข้อควรระวัง" value={warnings} onChange={(e) => setWarnings(e.target.value)} />
          <Box sx={{ bgcolor: '#f5f3f3', border: '1px solid', borderColor: 'divider', borderRadius: 1, p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
              <Typography sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: 14, fontWeight: 500 }}>
                <AddPhotoAlternateOutlined color="primary" fontSize="small" /> รูปภาพประกอบ (แนบได้หลายรูป)
              </Typography>
              <Button size="small" variant="outlined" startIcon={<AddRounded />} onClick={() => setImages((items) => [...items, { file_path: '', caption: '' }])}>เพิ่มรูปภาพ</Button>
            </Box>
            {images.map((image, index) => <Box key={index} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr auto', sm: '1fr 1fr auto' }, gap: 1, alignItems: 'center' }}>
              <TextField size="small" label="พาธหรือ URL รูปภาพ" value={image.file_path} onChange={(e) => updateImage(index, 'file_path', e.target.value)} sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' }, bgcolor: '#fff' }} />
              <TextField size="small" label="คำอธิบายรูป (ถ้ามี)" value={image.caption} onChange={(e) => updateImage(index, 'caption', e.target.value)} sx={{ bgcolor: '#fff' }} />
              <IconButton aria-label="ลบรูปภาพ" color="error" onClick={() => setImages((items) => items.filter((_, i) => i !== index))}><DeleteOutlineRounded /></IconButton>
            </Box>)}
          </Box>
          {error && <Alert severity="error">{error}</Alert>}
        </DialogContent>
        <DialogActions sx={{ borderTop: '1px solid', borderColor: 'divider', px: 3, py: 2, flexWrap: 'wrap', gap: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ mr: 'auto' }}>บันทึกข้อมูลลงฐานข้อมูล SQLite</Typography>
          <Button variant="outlined" onClick={onClose}>ยกเลิก</Button>
          <Button type="submit" disabled={saving} variant="contained">{article ? 'บันทึกการแก้ไข' : 'บันทึกบทความ'}</Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}

function ArticleReader({ article, onEdit, onDelete }: { article: Article; onEdit: () => void; onDelete: () => void }) {
  return (
    <Paper component="article" variant="outlined" aria-label="รายละเอียดบทความ" sx={{ ...panelSx, p: { xs: 2, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
      <Box component="header" sx={{ borderBottom: '1px solid', borderColor: surfaceBorder, pb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 220px', minWidth: 0 }}>
            <Chip icon={<LaptopMacOutlined />} label={article.device_model} size="small" sx={{ bgcolor: '#ff897d', color: '#76211c', mb: 1, '& .MuiChip-icon': { color: 'inherit' } }} />
            <Typography component="h2" sx={{ fontSize: 24, fontWeight: 600, lineHeight: 1.35, overflowWrap: 'anywhere' }}>{article.title}</Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button variant="outlined" size="small" startIcon={<EditOutlined />} onClick={onEdit}>แก้ไขบทความ</Button>
            <Button variant="outlined" color="error" size="small" startIcon={<DeleteOutlineRounded />} onClick={onDelete}>ลบบทความ</Button>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 1.5, color: secondaryText, fontSize: 12 }}>
          <span>ผู้เขียน: {article.author_name} · <span className="mono">{article.created_at}</span></span>
          <span>แก้ไขล่าสุด: {article.updated_by_name} · <span className="mono">{article.updated_at}</span></span>
        </Box>
      </Box>
      {article.warnings && <Box role="note" sx={{ bgcolor: '#fef3e2', color: '#663600', p: 2, borderRadius: 1, display: 'flex', gap: 1, alignItems: 'flex-start' }}>
        <WarningAmberRounded fontSize="small" />
        <Box><Typography sx={{ fontSize: 14, fontWeight: 600 }}>ข้อควรระวังในการดำเนินงาน</Typography>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{article.warnings}</Typography></Box>
      </Box>}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
        {[
          { title: 'อาการเสีย', text: article.symptoms, icon: <ReportProblemOutlined fontSize="small" /> },
          { title: 'สาเหตุที่พบ', text: article.cause, icon: <TroubleshootRounded fontSize="small" /> },
        ].map(({ title, text, icon }) => <Box component="section" key={title} sx={{ bgcolor: '#f5f3f3', p: 2, borderRadius: 1 }}>
          <Typography component="h3" sx={{ display: 'flex', alignItems: 'center', gap: 0.75, fontSize: 16, fontWeight: 600, '& svg': { color: primary } }}>{icon}{title}</Typography>
          <Typography variant="body2" sx={{ color: secondaryText, mt: 0.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{text || '—'}</Typography>
        </Box>)}
      </Box>
      <Box component="section">
        <Typography component="h3" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: 16, fontWeight: 600, '& svg': { color: primary } }}>
          <BuildOutlined fontSize="small" /> ขั้นตอนการแก้ไข
        </Typography>
        <Box component="ol" sx={{ listStyle: 'none', p: 0, m: '12px 0 0', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {article.solution.map((step, index) => <Box component="li" key={index} sx={{ display: 'grid', gridTemplateColumns: '28px minmax(0, 1fr)', gap: 1, alignItems: 'start' }}>
            <Box className="mono" sx={{ width: 28, height: 28, display: 'grid', placeItems: 'center', borderRadius: '50%', bgcolor: '#e9e8e7', color: primary, fontSize: 12 }}>{index + 1}</Box>
            <Typography variant="body2" sx={{ pt: 0.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{step}</Typography>
          </Box>)}
        </Box>
      </Box>
      {article.images.length > 0 && <Box component="section" sx={{ borderTop: '1px solid', borderColor: surfaceBorder, pt: 2 }}>
        <Typography component="h3" sx={{ display: 'flex', alignItems: 'center', gap: 1, fontSize: 16, fontWeight: 600, mb: 1.5, '& svg': { color: primary } }}>
          <PhotoLibraryOutlined fontSize="small" /> รูปภาพประกอบ ({article.images.length})
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
          {article.images.map((image, index) => <Box component="figure" key={index} sx={{ m: 0, overflow: 'hidden', border: '1px solid', borderColor: surfaceBorder, borderRadius: 1, bgcolor: '#f5f3f3' }}>
            {safeImagePath(image.file_path) && <Box component="img" src={safeImagePath(image.file_path)} alt={image.caption || article.title}
              loading="lazy" onError={(event) => { event.currentTarget.style.display = 'none' }}
              sx={{ display: 'block', width: '100%', height: 176, objectFit: 'cover' }} />}
            {image.caption && <Typography component="figcaption" variant="caption" sx={{ display: 'block', px: 1, py: 0.75, color: secondaryText }}>{image.caption}</Typography>}
          </Box>)}
        </Box>
      </Box>}
    </Paper>
  )
}

export default function BlogPage() {
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(() => articles[0]?.id ?? null)
  const [editing, setEditing] = useState<Article | null>(null)
  const [articleOpen, setArticleOpen] = useState(false)
  const [deleting, setDeleting] = useState<Article | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const readerRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const controller = new AbortController()
    const load = async () => {
      try {
        const response = await fetch('/api/repair_articles', { signal: controller.signal })
        if (!response.ok) throw new Error('API request failed')
        const data: unknown = await response.json()
        if (!Array.isArray(data)) throw new Error('Invalid article response')
        const rows = data.map(fromApiArticle).filter((row): row is Article => row !== null)
        setArticles(rows)
      } catch {
        if (!controller.signal.aborted) {
          setLoadError('โหลดบทความไม่สำเร็จ กรุณาตรวจสอบว่า API ทำงานอยู่')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }
    void load()
    return () => controller.abort()
  }, [])
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    return articles.filter((article) => !term || [article.title, article.symptoms, article.device_model]
      .some((value) => value.toLocaleLowerCase().includes(term)))
  }, [articles, query])
  const selected = filtered.find((article) => article.id === selectedId) ?? filtered[0]
  const closeEditor = () => { setEditing(null); setArticleOpen(false) }
  const saveArticle = async (article: Article) => {
    try {
      const response = await fetch(editing ? '/api/repair_articles/' + encodeURIComponent(editing.id) : '/api/repair_articles', {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: article.title, device_model: article.device_model, symptoms: article.symptoms,
          cause: article.cause, solution: article.solution, warnings: article.warnings,
          author_id: article.author_id || null, updated_by: article.updated_by || null, images: article.images,
        }),
      })
      if (!response.ok) return false
      const saved = fromApiArticle(await response.json())
      if (!saved) return false
      setArticles((items) => editing ? items.map((item) => item.id === saved.id ? saved : item) : [saved, ...items])
      setSelectedId(saved.id)
    } catch {
      return false
    }
    setQuery('')
    closeEditor()
    return true
  }
  const deleteArticle = async () => {
    if (!deleting) return
    setDeleteBusy(true)
    setActionError('')
    try {
      const response = await fetch('/api/repair_articles/' + encodeURIComponent(deleting.id), { method: 'DELETE' })
      if (!response.ok) throw new Error('Delete failed')
      setArticles((items) => items.filter((item) => item.id !== deleting.id))
      setDeleting(null)
    } catch {
      setActionError('ลบบทความไม่สำเร็จ กรุณาตรวจสอบ API แล้วลองอีกครั้ง')
    } finally {
      setDeleteBusy(false)
    }
  }

  return (
    <Box component="main" sx={{ width: '100%', maxWidth: 1280, mx: 'auto', px: { xs: 2, sm: 3 }, py: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
        <Typography component="h2" sx={{ fontSize: { xs: 20, sm: 24 }, fontWeight: 600 }}>บล็อกความรู้การซ่อม</Typography>
        <Button variant="contained" startIcon={<AddRounded />} onClick={() => setArticleOpen(true)}>
          เขียนบทความใหม่
        </Button>
      </Box>
      {loading && <Alert severity="info">กำลังโหลดบทความ...</Alert>}
      {loadError && <Alert severity="error">{loadError}</Alert>}
      <Paper component="section" variant="outlined" aria-label="ค้นหาบทความความรู้การซ่อม" sx={{ ...panelSx, p: { xs: 2, sm: 3 } }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 2, alignItems: 'end' }}>
          <Box>
            <Typography component="label" htmlFor="article-search" sx={{ display: 'block', fontSize: 12, fontWeight: 500, mb: 0.5 }}>
              ค้นหาบทความจากชื่อบทความ, อาการเสีย หรือรุ่นอุปกรณ์
            </Typography>
            <TextField id="article-search" type="search" fullWidth size="small" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="เช่น พัดลมเสียงดัง, จอดำ, Dell Latitude 5440, HP ProOne 440..."
              slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRounded sx={{ color: '#8f6f6c', fontSize: 20 }} /></InputAdornment> } }} />
          </Box>
          <Typography sx={{ fontSize: 12, fontWeight: 500, color: secondaryText, textAlign: { md: 'right' }, pb: { md: 1 } }}>
            บทความความรู้สำหรับทีม IT ภายในโรงพยาบาล
          </Typography>
        </Box>
      </Paper>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 5fr) minmax(0, 7fr)' }, gap: 3, alignItems: 'start' }}>
        <Box component="section" aria-label="รายการบทความ" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap', mb: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography component="h2" sx={{ fontSize: 18, fontWeight: 600 }}>บทความทั้งหมด</Typography>
              <Box role="status" className="mono" sx={{ minWidth: 24, px: 1, py: 0.25, borderRadius: 10, bgcolor: '#e9e8e7', fontSize: 12, textAlign: 'center' }}>{filtered.length}</Box>
            </Box>
            <Typography sx={{ color: secondaryText, fontSize: 12 }}>คลิกเพื่ออ่านวิธีแก้ไข</Typography>
          </Box>
          {filtered.map((article) => {
            const active = selected?.id === article.id
            return <Paper key={article.id} component="button" type="button" aria-pressed={active} variant="outlined"
              onClick={() => {
                setSelectedId(article.id)
                if (window.matchMedia('(max-width: 1199px)').matches) {
                  readerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
              }} sx={{
                ...panelSx, borderRadius: '12px', p: 2, width: '100%', textAlign: 'left', cursor: 'pointer',
                borderColor: active ? primary : surfaceBorder, bgcolor: active ? '#fff0ee' : '#fff',
                display: 'flex', flexDirection: 'column', gap: 0.75, font: 'inherit', color: 'inherit',
                '&:hover': { bgcolor: active ? '#ffe8e4' : '#f5f3f3' },
                '&:focus-visible': { outline: `2px solid ${primary}`, outlineOffset: 2 },
              }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                <Chip label={article.device_model} size="small" sx={{ bgcolor: '#e9e8e7', fontSize: 12 }} />
                <Box className="mono" sx={{ fontSize: 12, color: secondaryText }}>{article.updated_at}</Box>
              </Box>
              <Typography component="span" sx={{ fontSize: 16, lineHeight: 1.5, fontWeight: 600, color: active ? primary : '#1b1c1c', overflowWrap: 'anywhere' }}>{article.title}</Typography>
              <Typography component="span" variant="body2" sx={{ color: secondaryText, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{article.symptoms}</Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, pt: 0.5, fontSize: 12, color: secondaryText }}>
                <span>แก้ไขล่าสุด: {article.updated_by_name}</span>
                {article.images.length > 0 && <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: primary, whiteSpace: 'nowrap' }}><PhotoLibraryOutlined sx={{ fontSize: 15 }} />{article.images.length} รูป</Box>}
              </Box>
            </Paper>
          })}
          {filtered.length === 0 && <Paper variant="outlined" sx={{ ...panelSx, p: 4, textAlign: 'center' }}>
            <ArticleOutlined sx={{ fontSize: 36, color: '#8f6f6c' }} />
            <Typography sx={{ fontWeight: 600 }}>ไม่พบข้อมูลบทความที่ตรงกับคำค้นหา</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>ลองค้นหาด้วยชื่อรุ่นอุปกรณ์ อาการเสีย หรือล้างคำค้นหา</Typography>
            <Button variant="outlined" onClick={() => setQuery('')}>ล้างคำค้นหา</Button>
          </Paper>}
        </Box>
        <Box ref={readerRef} sx={{ minWidth: 0, scrollMarginTop: '110px' }}>
          {selected ? <ArticleReader article={selected} onEdit={() => setEditing(selected)}
            onDelete={() => { setActionError(''); setDeleting(selected) }} />
            : <Paper variant="outlined" sx={{ ...panelSx, p: 3 }}><Typography color="text.secondary">เลือกบทความเพื่ออ่านรายละเอียด</Typography></Paper>}
        </Box>
      </Box>
      {(articleOpen || editing) && <ArticleEditor article={editing} onClose={closeEditor} onSave={saveArticle} />}
      <Dialog open={Boolean(deleting)} onClose={() => { if (!deleteBusy) setDeleting(null) }}>
        <DialogTitle>ยืนยันการลบบทความ</DialogTitle>
        <DialogContent>
          <Typography>ต้องการลบ “{deleting?.title}” หรือไม่?</Typography>
          {actionError && <Alert severity="error" sx={{ mt: 1 }}>{actionError}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button disabled={deleteBusy} onClick={() => setDeleting(null)}>ยกเลิก</Button>
          <Button disabled={deleteBusy} color="error" onClick={() => void deleteArticle()}>ลบ</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
