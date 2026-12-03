const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
app.use(express.json());

// เปิดฐานข้อมูลเดิม
const dbPath = path.join(__dirname, "data", "somdej.db");
const db = new Database(dbPath, { readonly: true });

app.get("/api/device", (req, res) => {
    try {
        const device = db.prepare("SELECT device_id, serial_number,device_type,contract_id,current_location_id,current_location_updated_at,created_at,updated_at FROM Device").all();
        res.json(device);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "อ่านข้อมูลไม่สำเร็จ" });
    }
});

app.listen(3000, () => {
    console.log("API พร้อมใช้งานที่ http://localhost:3000");
});