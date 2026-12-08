import express from 'express'
import Database from 'better-sqlite3'
import path from 'node:path'

const app = express()
const port = Number(process.env.PORT || 3000)
const dbPath = process.env.SQLITE_DB_PATH
  ? path.resolve(process.env.SQLITE_DB_PATH)
  : 'C:\\Users\\jinnawat\\somdej.db'

app.use(express.json())

let db
try {
  db = new Database(dbPath, { fileMustExist: true })
  console.log(`เปิดฐานข้อมูล SQLite: ${dbPath}`)
} catch (error) {
  console.error(`เปิดฐานข้อมูลไม่ได้: ${dbPath}`)
  console.error(error.message)
}

app.get('/api/device', (_req, res) => {
  if (!db) {
    return res.status(500).json({ error: 'เปิดฐานข้อมูลไม่ได้ กรุณาตรวจสอบ SQLITE_DB_PATH' })
  }

  try {
    const rows = db.prepare('SELECT * FROM Devices').all()
    const headers = Object.values(rows[0] ?? {}).map((value) => String(value))
    const devices = rows.slice(1).map((row) => {
      const values = Object.values(row)
      return Object.fromEntries(headers.map((header, index) => [header, values[index]]))
    })
    res.json(devices)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'อ่านตาราง Devices ไม่สำเร็จ ตรวจสอบ schema ฐานข้อมูล' })
  }
})

app.delete('/api/device/:id', (req, res) => {
  if (!db) {
    return res.status(500).json({ error: 'เปิดฐานข้อมูลไม่ได้ กรุณาตรวจสอบ SQLITE_DB_PATH' })
  }

  const deviceId = req.params.id
  if (!deviceId || deviceId === 'device_id') {
    return res.status(400).json({ error: 'รหัสอุปกรณ์ไม่ถูกต้อง' })
  }

  try {
    // ตาราง Devices เก็บชื่อคอลัมน์จริงไว้ในแถวแรก และเก็บข้อมูลจริงใน field1-field8
    const result = db.prepare('DELETE FROM Devices WHERE field1 = ?').run(deviceId)
    if (result.changes === 0) {
      return res.status(404).json({ error: 'ไม่พบอุปกรณ์ที่ต้องการลบ' })
    }
    res.json({ message: 'ลบข้อมูลอุปกรณ์สำเร็จ', deletedId: deviceId })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'ลบข้อมูลอุปกรณ์ไม่สำเร็จ' })
  }
})

app.get('/', (_req, res) => res.send('Asset API is running. Try GET /api/device'))

app.listen(port, () => {
  console.log(`API พร้อมใช้งานที่ http://localhost:${port}`)
})
