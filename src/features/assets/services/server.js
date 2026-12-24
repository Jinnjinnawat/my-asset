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

app.post('/api/device', (req, res) => {
    const { device_id, serial_number, device_type, contract_id, current_location_id } = req.body ?? {}
    if (![device_id, serial_number, device_type, current_location_id].every(
        value => typeof value === 'string' && value.trim()
    ) || !['Notebook', 'All-in-One'].includes(device_type) || device_id.trim() === 'device_id' ||
        (contract_id != null && typeof contract_id !== 'string')) {
        return res.status(400).json({ error: 'กรุณากรอกข้อมูลอุปกรณ์ให้ครบ' })
    }
    const device = {
        device_id: device_id.trim(), serial_number: serial_number.trim(), device_type,
        contract_id: contract_id?.trim() || '', current_location_id: current_location_id.trim(),
        current_location_updated_at: new Date().toISOString(),
    }
    try {
        const insert = db.transaction(() => {
            if (db.prepare('SELECT 1 FROM Devices WHERE field1 = ?').get(device.device_id)) return 'duplicate'
            if (!db.prepare("SELECT 1 FROM Locations WHERE field1 = ? AND field1 <> 'location_id'").get(device.current_location_id)) return 'location'
            if (device.contract_id && !db.prepare("SELECT 1 FROM Contracts WHERE field1 = ? AND field1 <> 'contract_id'").get(device.contract_id)) return 'contract'
            db.prepare(`INSERT INTO Devices (field1, field2, field3, field4, field5, field6, field7, field8)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(device.device_id, device.serial_number, device.device_type,
                device.contract_id, device.current_location_id, device.current_location_updated_at,
                device.current_location_updated_at, device.current_location_updated_at)
            return 'ok'
        })
        const result = insert.immediate()
        if (result === 'duplicate') return res.status(409).json({ error: 'รหัสอุปกรณ์นี้มีอยู่แล้ว' })
        if (result === 'location') return res.status(400).json({ error: 'ไม่พบสถานที่ที่เลือก' })
        if (result === 'contract') return res.status(400).json({ error: 'ไม่พบสัญญาที่เลือก' })
        res.status(201).json(device)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'เพิ่มอุปกรณ์ไม่สำเร็จ' })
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

app.post('/api/locations', (req, res) => {
    const { location_id, department, building, floor } = req.body ?? {}
    if (![location_id, department, building, floor].every(
            value => typeof value === 'string' && value.trim().length > 0
        ) || location_id.trim() === 'location_id') {
        return res.status(400).json({ error: 'กรุณาระบุรหัสสถานที่ หน่วยงาน อาคาร และชั้น' })
    }
    const location = {
        location_id: location_id.trim(),
        department: department.trim(),
        building: building.trim(),
        floor: floor.trim(),
    }
    try {
        const insertLocation = db.transaction(() => {
            if (db.prepare('SELECT 1 FROM Locations WHERE field1 = ? LIMIT 1').get(location.location_id)) return false
            db.prepare('INSERT INTO Locations (field1, field2, field3, field4) VALUES (?, ?, ?, ?)')
                .run(location.location_id, location.department, location.building, location.floor)
            return true
        })
        if (!insertLocation.immediate()) return res.status(409).json({ error: 'รหัสสถานที่นี้มีอยู่แล้ว' })
        res.status(201).json(location)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'เพิ่มสถานที่ไม่สำเร็จ' })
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
app.get('/api/Contracts', (_req, res) => {
    try {
        const contracts = db.prepare(`
       SELECT
    field1 AS contract_id,
    field2 AS contract_number,
    field3 AS vendor_name,
    field4 AS start_date,
    field5 AS end_date
  FROM Contracts
  WHERE field1 <> 'contract_id'
    `).all()

        res.json(contracts)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'อ่านข้อมูล Contracts ไม่สำเร็จ' })
    }
})

app.post('/api/contracts', (req, res) => {
    const { contract_id, contract_number, vendor_name, start_date, end_date } = req.body ?? {}
    if (![contract_id, contract_number, vendor_name, start_date, end_date]
        .every(value => typeof value === 'string' && value.trim()) || contract_id.trim() === 'contract_id') {
        return res.status(400).json({ error: 'กรุณากรอกข้อมูลสัญญาให้ครบ' })
    }
    const contract = {
        contract_id: contract_id.trim(), contract_number: contract_number.trim(), vendor_name: vendor_name.trim(),
        start_date: start_date.trim(), end_date: end_date.trim(),
    }
    try {
        const insert = db.transaction(() => {
            if (db.prepare('SELECT 1 FROM Contracts WHERE field1 = ? LIMIT 1').get(contract.contract_id)) return false
            db.prepare('INSERT INTO Contracts (field1, field2, field3, field4, field5) VALUES (?, ?, ?, ?, ?)')
                .run(contract.contract_id, contract.contract_number, contract.vendor_name, contract.start_date, contract.end_date)
            return true
        })
        if (!insert.immediate()) return res.status(409).json({ error: 'รหัสสัญญานี้มีอยู่แล้ว' })
        res.status(201).json(contract)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'เพิ่มสัญญาไม่สำเร็จ' })
    }
})

app.put('/api/contracts/:id', (req, res) => {
    const { contract_number, vendor_name, start_date, end_date } = req.body ?? {}
    if (req.params.id === 'contract_id' || ![contract_number, vendor_name, start_date, end_date]
        .every(value => typeof value === 'string' && value.trim())) {
        return res.status(400).json({ error: 'กรุณากรอกข้อมูลสัญญาให้ครบ' })
    }
    const contract = {
        contract_id: req.params.id, contract_number: contract_number.trim(),
        vendor_name: vendor_name.trim(), start_date: start_date.trim(), end_date: end_date.trim(),
    }
    try {
        const result = db.prepare(`
            UPDATE Contracts SET field2 = ?, field3 = ?, field4 = ?, field5 = ?
            WHERE field1 = ? AND field1 <> 'contract_id'
        `).run(contract.contract_number, contract.vendor_name, contract.start_date, contract.end_date, contract.contract_id)
        if (!result.changes) return res.status(404).json({ error: 'ไม่พบสัญญา' })
        res.json(contract)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'แก้ไขสัญญาไม่สำเร็จ' })
    }
})

const deleteContract = db.transaction((id) => {
    const header = db.prepare('SELECT * FROM Devices LIMIT 1').get()
    const column = Object.keys(header ?? {}).find(name => header[name] === 'contract_id')
    if (!column) throw new Error('Missing contract_id in Devices')
    if (db.prepare(`SELECT 1 FROM Devices WHERE "${column}" = ? LIMIT 1`).get(id)) return 'in-use'
    const result = db.prepare("DELETE FROM Contracts WHERE field1 = ? AND field1 <> 'contract_id'").run(id)
    return result.changes ? 'deleted' : 'missing'
})

app.delete('/api/contracts/:id', (req, res) => {
    if (req.params.id === 'contract_id') return res.status(400).json({ error: 'รหัสสัญญาไม่ถูกต้อง' })
    try {
        const result = deleteContract(req.params.id)
        if (result === 'in-use') return res.status(409).json({ error: 'สัญญานี้ถูกอ้างอิงโดยอุปกรณ์ จึงลบไม่ได้' })
        if (result === 'missing') return res.status(404).json({ error: 'ไม่พบสัญญา' })
        res.json({ message: 'ลบสัญญาแล้ว' })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'ลบสัญญาไม่สำเร็จ' })
    }
})

app.listen(port, () => {
    console.log(`API พร้อมใช้งานที่ http://localhost:${port}`)
})
