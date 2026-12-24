import express from 'express'
import Database from 'better-sqlite3'
import path from 'node:path'

const app = express()
const port = Number(process.env.PORT || 3000)
const dbPath = process.env.SQLITE_DB_PATH ?
    path.resolve(process.env.SQLITE_DB_PATH) :
    'C:\\Users\\jinnawat\\somdej.db'

app.use(express.json())

const db = new Database(dbPath, { fileMustExist: true })
console.log(`เปิดฐานข้อมูล SQLite: ${dbPath}`)

function readDevices() {
    const rows = db.prepare('SELECT * FROM Devices').all()
    const headers = Object.values(rows[0] ?? {}).map((value) => String(value))
    return rows.slice(1).map((row) => {
        const values = Object.values(row)
        return Object.fromEntries(headers.map((header, index) => [header, values[index]]))
    })
}

app.get('/api/device', (_req, res) => {
    try {
        res.json(readDevices())
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'อ่านตาราง Devices ไม่สำเร็จ ตรวจสอบ schema ฐานข้อมูล' })
    }
})

app.delete('/api/device/:id', (req, res) => {
    const deviceId = req.params.id
    if (!deviceId || deviceId === 'device_id') {
        return res.status(400).json({ error: 'รหัสอุปกรณ์ไม่ถูกต้อง' })
    }

    try {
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
app.get('/api/locations', (_req, res) => {
    try {
        const locations = db.prepare(`
       SELECT
    field1 AS location_id,
    field2 AS department,
    field3 AS building,
    field4 AS floor
  FROM Locations
  WHERE field1 <> 'location_id'
    `).all()

        res.json(locations)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'อ่านข้อมูล Locations ไม่สำเร็จ' })
    }
})

app.listen(port, () => {
    console.log(`API พร้อมใช้งานที่ http://localhost:${port}`)
})
