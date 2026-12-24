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

app.put('/api/locations/:id', (req, res) => {
    const { id } = req.params
    const { department, building, floor } = req.body ?? {}
    if (id === 'location_id' || ![department, building, floor].every(
        value => typeof value === 'string' && value.trim().length > 0
    )) {
        return res.status(400).json({ error: 'กรุณาระบุหน่วยงาน อาคาร และชั้น' })
    }
    try {
        const result = db.prepare(`
            UPDATE Locations SET field2 = ?, field3 = ?, field4 = ?
            WHERE field1 = ? AND field1 <> 'location_id'
        `).run(department.trim(), building.trim(), floor.trim(), id)
        if (!result.changes) return res.status(404).json({ error: 'ไม่พบสถานที่' })
        res.json({ location_id: id, department: department.trim(), building: building.trim(), floor: floor.trim() })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'แก้ไขสถานที่ไม่สำเร็จ' })
    }
})

const deleteLocation = db.transaction((id) => {
    // Read field positions from the header rows used by this database.
    const referencesLocation = (table, header) => {
        const columns = db.prepare(`PRAGMA table_info(${table})`).all().map(column => column.name)
        const first = db.prepare(`SELECT * FROM ${table} LIMIT 1`).get()
        const column = columns.find(name => first?.[name] === header)
        if (!column) throw new Error(`Missing ${header} in ${table}`)
        return Boolean(db.prepare(`SELECT 1 FROM ${table} WHERE "${column}" = ? LIMIT 1`).get(id))
    }
    if (referencesLocation('Devices', 'current_location_id') ||
        referencesLocation('LocationHistory', 'location_id')) return 'in-use'
    const result = db.prepare("DELETE FROM Locations WHERE field1 = ? AND field1 <> 'location_id'").run(id)
    return result.changes ? 'deleted' : 'missing'
})

app.delete('/api/locations/:id', (req, res) => {
    if (req.params.id === 'location_id') return res.status(400).json({ error: 'รหัสสถานที่ไม่ถูกต้อง' })
    try {
        const result = deleteLocation(req.params.id)
        if (result === 'in-use') return res.status(409).json({ error: 'สถานที่นี้ถูกใช้งานในอุปกรณ์หรือประวัติ จึงลบไม่ได้' })
        if (result === 'missing') return res.status(404).json({ error: 'ไม่พบสถานที่' })
        res.json({ message: 'ลบสถานที่แล้ว' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'ลบสถานที่ไม่สำเร็จ' })
    }
})

app.listen(port, () => {
    console.log(`API พร้อมใช้งานที่ http://localhost:${port}`)
})
