# 🚀 Neon Postgres Setup Guide

## ขั้นตอนการตั้งค่า Neon Database

### 1. สร้าง Neon Database (ฟรี)

1. ไปที่ https://neon.tech
2. สมัครสมาชิก (ใช้ GitHub, Google หรือ Email)
3. คลิก **Create a project**
4. ตั้งชื่อ project (เช่น: sales-recording-system)
5. เลือก region ที่ใกล้ที่สุด (แนะนำ: Singapore สำหรับประเทศไทย)
6. คลิก **Create project**

### 2. คัดลอก Connection String

หลังจากสร้าง project แล้ว:

1. ไปที่ **Dashboard** → **Connection Details**
2. คัดลอก **Connection string** ที่ขึ้นต้นด้วย `postgresql://`
3. จะได้ link แบบนี้:
   ```
   postgresql://username:password@ep-xxx-xxx.region.aws.neon.tech/dbname?sslmode=require
   ```

### 3. ตั้งค่า Environment Variable

#### **บน Replit:**
1. ไปที่ **Secrets** (ไอคอนกุญแจทางซ้าย)
2. เพิ่ม secret ใหม่:
   - **Key:** `DATABASE_URL`
   - **Value:** วาง connection string ที่คัดลอกมา
3. คลิก **Add Secret**

#### **บน Vercel:**
1. ไปที่ **Project Settings** → **Environment Variables**
2. เพิ่มตัวแปรใหม่:
   - **Key:** `DATABASE_URL`
   - **Value:** วาง connection string
3. เลือก **Production, Preview, และ Development**
4. คลิก **Save**

#### **Local Development:**
สร้างไฟล์ `.env` ที่ root directory:
```env
DATABASE_URL=postgresql://username:password@ep-xxx-xxx.region.aws.neon.tech/dbname?sslmode=require
```

### 4. รันโปรเจค

```bash
npm install
npm start
```

Database จะถูกสร้างตารางอัตโนมัติเมื่อ server รันครั้งแรก! 🎉

---

## 📊 ดู Database ของคุณ

1. ไปที่ Neon Console → **Tables**
2. จะเห็นตาราง:
   - `categories` - หมวดหมู่สินค้า
   - `sales` - รายการขาย

---

## 💡 Tips

- **ฟรี:** 0.5 GB, 191 compute hours/เดือน
- **Scale-to-zero:** ปิดอัตโนมัติเมื่อไม่ใช้งาน (ไม่เสียเงิน)
- **Backup:** สามารถทำ snapshot ได้ใน Neon Console
- **Branch:** สร้าง branch สำหรับ testing ได้ฟรี

---

## 🔒 ความปลอดภัย

- ⚠️ **อย่าแชร์ DATABASE_URL** กับใคร
- ✅ ใช้ Environment Variables เสมอ
- ✅ ไม่ commit `.env` เข้า git

---

## ❓ Troubleshooting

### Connection Error
- ตรวจสอบว่า `DATABASE_URL` ตั้งค่าถูกต้องใน Secrets/Environment Variables
- ตรวจสอบว่า connection string มี `?sslmode=require` ต่อท้าย

### Tables ไม่ถูกสร้าง
- ตรวจสอบ console logs มี error หรือไม่
- Restart server: `npm start`

### ต้องการลบข้อมูลทั้งหมด
ใน Neon Console:
```sql
TRUNCATE TABLE sales RESTART IDENTITY CASCADE;
TRUNCATE TABLE categories RESTART IDENTITY CASCADE;
```

---

🎉 **เรียบร้อย!** ระบบของคุณพร้อมใช้งานบน Cloud Database แล้ว
