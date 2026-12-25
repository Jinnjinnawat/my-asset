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
    `).all()

        res.json(contracts)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'อ่านข้อมูล Locations ไม่สำเร็จ' })
    }
})
app.get('/api/LocationHistory', (_req, res) => {
    try {
        const LocationHistory = db.prepare(`
       SELECT
    field1 AS history_id,
    field2 AS device_id,
    field3 AS location_id,
    field4 AS department_snapshot,
    field5 AS building_snapshot,
    field6 AS floor_snapshot,
    field7 AS recorded_at
  FROM LocationHistory
  WHERE field1 <> 'history_id'
    `).all()

        res.json(LocationHistory)
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'อ่านประวัติสถานที่ไม่สำเร็จ' })
    }
})
const names = ['id', 'title', 'device_model', 'symptoms', 'cause', 'solution', 'warnings',
    'author_id', 'updated_by', 'created_at', 'updated_at']

function registerRepairArticles(app, db) {
    const columns = () => {
        const available = new Set(db.prepare('PRAGMA table_info(repair_articles)').all().map(c => c.name))
        const result = available.has('id') ? names : names.map((_, i) => 'field' + (i + 1))
        if (!result.every(name => available.has(name))) throw new Error('repair_articles schema ไม่ครบ')
        return result
    }
    const hasImages = () => Boolean(db.prepare(
        "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'repair_article_images'"
    ).get())
    const select = (cols) => 'SELECT ' + cols.map((col, i) => col + ' AS ' + names[i]).join(', ') +
        ' FROM repair_articles WHERE ' + cols[0] + " <> 'id'"
    const getArticle = (cols, id) => {
        const row = db.prepare(select(cols) + ' AND ' + cols[0] + ' = ?').get(id)
        if (!row) return null
        row.images = hasImages() ? db.prepare(
            'SELECT file_path, caption FROM repair_article_images WHERE article_id = ? ORDER BY position'
        ).all(String(row.id)) : []
        return row
    }
    const saveImages = (id, images) => {
        if (images === undefined) return
        if (!images.length && !hasImages()) return
        db.exec('CREATE TABLE IF NOT EXISTS repair_article_images (' +
            'article_id TEXT NOT NULL, position INTEGER NOT NULL, file_path TEXT NOT NULL, ' +
            'caption TEXT NOT NULL, PRIMARY KEY (article_id, position))')
        db.prepare('DELETE FROM repair_article_images WHERE article_id = ?').run(String(id))
        const insert = db.prepare('INSERT INTO repair_article_images (article_id, position, file_path, caption) VALUES (?, ?, ?, ?)')
        images.forEach((image, position) => insert.run(String(id), position, image.file_path, image.caption))
    }
    const parseBody = (body) => {
        if (!body || typeof body !== 'object') return null
        const required = ['title', 'device_model', 'symptoms', 'cause']
        if (!required.every(key => typeof body[key] === 'string' && body[key].trim())) return null
        const solution = Array.isArray(body.solution) && body.solution.every(s => typeof s === 'string')
            ? body.solution.join('\n') : body.solution
        if (typeof solution !== 'string' || !solution.trim()) return null
        if (body.warnings != null && typeof body.warnings !== 'string') return null
        if (['author_id', 'updated_by'].some(key => body[key] != null &&
            typeof body[key] !== 'string' && typeof body[key] !== 'number')) return null
        if (body.images !== undefined && (!Array.isArray(body.images) || !body.images.every(image =>
            image && typeof image.file_path === 'string' && image.file_path.trim() &&
            (image.caption == null || typeof image.caption === 'string')))) return null
        return {
            ...Object.fromEntries(required.map(key => [key, body[key].trim()])),
            solution: solution.trim(), warnings: (body.warnings ?? '').trim(),
            author_id: body.author_id == null ? null : String(body.author_id),
            updated_by: body.updated_by == null ? null : String(body.updated_by),
            images: body.images?.map(image => ({ file_path: image.file_path.trim(), caption: (image.caption ?? '').trim() })),
        }
    }
    const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ')
    const fail = (res, error) => {
        console.error(error)
        return res.status(500).json({ error: 'จัดการบทความซ่อมไม่สำเร็จ' })
    }
    app.get('/api/repair_articles', (_req, res) => {
        try {
            const cols = columns()
            const rows = db.prepare(select(cols)).all()
            const imageRows = hasImages() ? db.prepare(
                'SELECT article_id, file_path, caption FROM repair_article_images ORDER BY position'
            ).all() : []
            const images = new Map()
            for (const { article_id, file_path, caption } of imageRows) {
                if (!images.has(article_id)) images.set(article_id, [])
                images.get(article_id).push({ file_path, caption })
            }
            res.json(rows.map(row => ({ ...row, images: images.get(String(row.id)) ?? [] })))
        } catch (error) { fail(res, error) }
    })
    app.get('/api/repair_articles/:id', (req, res) => {
        try {
            const row = getArticle(columns(), req.params.id)
            return row ? res.json(row) : res.status(404).json({ error: 'ไม่พบบทความ' })
        } catch (error) { fail(res, error) }
    })
    app.post('/api/repair_articles', (req, res) => {
        const body = parseBody(req.body)
        if (!body) return res.status(400).json({ error: 'กรุณากรอกข้อมูลบทความให้ครบถ้วน' })
        try {
            const row = db.transaction(() => {
                const cols = columns()
                const max = db.prepare('SELECT MAX(CAST(' + cols[0] + ' AS INTEGER)) AS n FROM repair_articles ' +
                    "WHERE " + cols[0] + " <> 'id' AND " + cols[0] + " NOT GLOB '*[^0-9]*'").get().n ?? 0
                const id = String(max + 1)
                const timestamp = now()
                db.prepare('INSERT INTO repair_articles (' + cols.join(', ') + ') VALUES (' +
                    cols.map(() => '?').join(', ') + ')').run(
                    id, body.title, body.device_model, body.symptoms, body.cause, body.solution,
                    body.warnings, body.author_id, body.updated_by ?? body.author_id, timestamp, timestamp
                )
                saveImages(id, body.images)
                return getArticle(cols, id)
            }).immediate()
            res.status(201).json(row)
        } catch (error) { fail(res, error) }
    })
    app.put('/api/repair_articles/:id', (req, res) => {
        const body = parseBody(req.body)
        if (!body) return res.status(400).json({ error: 'กรุณากรอกข้อมูลบทความให้ครบถ้วน' })
        try {
            const row = db.transaction(() => {
                const cols = columns()
                const old = getArticle(cols, req.params.id)
                if (!old) return null
                db.prepare('UPDATE repair_articles SET ' + cols.slice(1, 7).map(col => col + ' = ?').join(', ') +
                    ', ' + cols[8] + ' = ?, ' + cols[10] + ' = ? WHERE ' + cols[0] + ' = ?').run(
                    body.title, body.device_model, body.symptoms, body.cause, body.solution, body.warnings,
                    body.updated_by ?? old.updated_by, now(), old.id
                )
                saveImages(old.id, body.images)
                return getArticle(cols, old.id)
            }).immediate()
            return row ? res.json(row) : res.status(404).json({ error: 'ไม่พบบทความ' })
        } catch (error) { fail(res, error) }
    })
    app.delete('/api/repair_articles/:id', (req, res) => {
        try {
            const deleted = db.transaction(() => {
                const cols = columns()
                const row = getArticle(cols, req.params.id)
                if (!row) return false
                db.prepare('DELETE FROM repair_articles WHERE ' + cols[0] + ' = ?').run(row.id)
                if (hasImages()) db.prepare('DELETE FROM repair_article_images WHERE article_id = ?').run(String(row.id))
                return true
            }).immediate()
            return deleted ? res.json({ message: 'ลบบทความแล้ว' }) : res.status(404).json({ error: 'ไม่พบบทความ' })
        } catch (error) { fail(res, error) }
    })
}

registerRepairArticles(app, db)
app.listen(port, () => {
    console.log(`API พร้อมใช้งานที่ http://localhost:${port}`)
})
