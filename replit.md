# Sales Recording System

## Overview
ระบบบันทึกการขายแบบเต็มรูปแบบ พัฒนาด้วย Node.js, Express.js, Neon Postgres และ Bootstrap พร้อม Dark Mode

## Project Structure
- **Backend**: Node.js + Express.js
- **Database**: Neon Postgres (Cloud Serverless PostgreSQL)
- **Template Engine**: EJS
- **Frontend**: Bootstrap 5.3.2 + Custom CSS/JS
- **Server Port**: 5000

## Recent Changes
- **2025-11-17**: แปลงจาก SQLite เป็น Neon Postgres สำหรับ Vercel deployment
  - ติดตั้ง @neondatabase/serverless และ ws packages
  - แปลง database.js ให้ใช้ Pool connection และ async/await
  - แปลง server.js ทุก route ให้ใช้ async/await
  - เปลี่ยน SQL syntax จาก SQLite เป็น PostgreSQL
  - เพิ่มไฟล์ NEON_SETUP.md สำหรับคู่มือการตั้งค่า
  - อัพเดท vercel.json เพื่อรองรับ Vercel deployment
  - ลบ better-sqlite3 package
- **2025-11-14**: เพิ่มระบบจัดการหมวดหมู่ครบถ้วนพร้อมระบบป้องกันข้อมูล
  - สร้างตาราง categories และเชื่อมโยงกับ sales (foreign key)
  - เปิดใช้งาน SQLite Foreign Key Enforcement (PRAGMA foreign_keys=ON)
  - เพิ่ม 6 หมวดหมู่เริ่มต้น: ทั่วไป, อาหาร, เครื่องดื่ม, เสื้อผ้า, อิเล็กทรอนิกส์, อื่นๆ
  - สร้างหน้าจัดการหมวดหมู่ (เพิ่ม/ลบหมวดหมู่)
  - ป้องกันการลบหมวดหมู่ที่มีรายการขายอ้างอิงอยู่
  - เพิ่มฟิลเตอร์หมวดหมู่ในทุกส่วนสรุป (ต่อวัน, ต่อเดือน, ผลสรุปรวม)
  - แสดง dropdown เลือกหมวดหมู่ในฟอร์มเพิ่ม/แก้ไขรายการขาย
- **2025-11-14**: เพิ่มฟีเจอร์ "ดูผลสรุปรวม" พร้อมรายละเอียดตามวัน
  - เพิ่ม query ใน server.js สำหรับดึงยอดรวมทั้งหมดและรายการตามวัน
  - เพิ่มปุ่ม "ดูผลสรุปรวม" ในส่วนสรุปยอดต่อวัน
  - แสดงผลยอดรวมทั้งหมด, กำไรรวม, เฉพาะทุน และจำนวนรายการทั้งหมด
  - เพิ่มตารางแสดงรายละเอียดแต่ละวัน พร้อมยอดรวม กำไร และทุนของแต่ละวัน
  - ใช้ query parameter ?summary=1 ในการแสดง/ซ่อนผลสรุป
- **2025-11-14**: เปลี่ยนทั้งโปรเจกต์จาก PHP เป็น Node.js
  - แปลง PHP server เป็น Express.js
  - แปลง PDO database เป็น better-sqlite3
  - แปลง PHP templates เป็น EJS
  - ย้าย static assets (CSS, JS) มาใช้กับ Express
  - ลบไฟล์ PHP ทั้งหมด (public/, src/, migrations/)
  - อัปเดต workflow ใช้ `npm start` แทน `python -m http.server`
  - ระบบทำงานได้เต็มรูปแบบเหมือนเดิม

## Features
- เพิ่ม/แก้ไข/ลบรายการขาย
- จัดการหมวดหมู่สินค้า (เพิ่ม/ลบหมวดหมู่)
- เลือกหมวดหมู่เมื่อบันทึกรายการขาย
- กรองรายการตามหมวดหมู่ในทุกส่วนสรุป
- สรุปยอดต่อวัน และต่อเดือน
- ดูผลสรุปรวมทั้งหมด (ยอดรวม, กำไรรวม, เฉพาะทุน)
- คำนวณกำไรและทุน
- ป้องกันการลบหมวดหมู่ที่มีรายการขายอ้างอิง
- Dark Mode with localStorage
- Responsive design

## Technical Details
- Database: Neon Postgres (Cloud) - ต้องตั้งค่า DATABASE_URL environment variable
- ตารางจะถูกสร้างอัตโนมัติเมื่อ server รันครั้งแรก
- Server รันบน port 5000 (bind to 0.0.0.0)
- ใช้ EJS สำหรับ server-side rendering
- Bootstrap Modals สำหรับแก้ไขและลบข้อมูล
- PostgreSQL Foreign Key Constraints เพื่อความปลอดภัยของข้อมูล
- หมวดหมู่เริ่มต้น 6 หมวดหมู่จะถูกสร้างอัตโนมัติหากยังไม่มี
- รองรับการ deploy บน Vercel (serverless)

## Setup Instructions
ดูวิธีการตั้งค่า Neon Database ได้ที่ `NEON_SETUP.md`
