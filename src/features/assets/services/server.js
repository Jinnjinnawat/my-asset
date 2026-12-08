const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
app.use(express.json());

// เปิดฐานข้อมูลเดิม
const dbPath = path.join(__dirname, "data", "somdej.db");
const db = new Database(dbPath);

app.get("/api/device", (req, res) => {
    try {
        const device = db.prepare("SELECT device_id, serial_number,device_type,contract_id,current_location_id,current_location_updated_at,created_at,updated_at FROM Device").all();
        res.json(device);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "อ่านข้อมูลไม่สำเร็จ" });
    }
});

app.delete("/api/device/:id", (req, res) => {
    const deviceId = req.params.id;
    if (!deviceId) {
        return res.status(400).json({ error: "กรุณาระบุรหัสอุปกรณ์" });
    }

    try {
        const result = db.prepare("DELETE FROM Device WHERE device_id = ?").run(deviceId);
        if (result.changes === 0) {
            return res.status(404).json({ error: "ไม่พบอุปกรณ์ที่ต้องการลบ" });
        }
        res.json({ message: "ลบข้อมูลอุปกรณ์สำเร็จ", deletedId: deviceId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "ลบข้อมูลอุปกรณ์ไม่สำเร็จ" });
    }
});

app.listen(3000, () => {
    console.log("API พร้อมใช้งานที่ http://localhost:3000");
});
