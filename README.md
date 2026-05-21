# Kai Computer

ตัวอย่างเว็บขายอุปกรณ์คอมพิวเตอร์ออนไลน์ สร้างด้วย Next.js, Tailwind CSS และ Postgres พร้อมแนวทาง deploy ขึ้น Vercel

## ฟีเจอร์หลัก

- หน้าแรกพร้อมแบนเนอร์และสินค้ายอดนิยม
- หน้าสินค้าทั้งหมดและหน้ารายละเอียดสินค้า
- ตะกร้าสินค้า เพิ่ม ลด ลบ และคำนวณราคารวม
- หน้าเช็กเอาท์พร้อมข้อมูลจัดส่ง
- ระบบชำระเงินแบบโอนเงิน พร้อมเลขอ้างอิงและลิงก์สลิป
- ระบบแอดมินอย่างง่ายสำหรับจัดการสินค้าและสถานะคำสั่งซื้อ
- ใช้ Postgres สำหรับเก็บข้อมูลสินค้า ตะกร้า คำสั่งซื้อ รายการสินค้าในคำสั่งซื้อ และการชำระเงิน

## โครงสร้างโปรเจกต์

```text
app/
  admin/                 หน้าแอดมิน
  api/                   Route handlers สำหรับ cart, orders, payments และ admin
  cart/                  หน้าตะกร้าสินค้า
  checkout/              หน้าเช็กเอาท์
  payment/[orderId]/     หน้าชำระเงิน
  products/              หน้ารายการสินค้าและรายละเอียดสินค้า
components/              UI components ฝั่ง client/server
lib/                     database helpers, types, seed data, utilities
public/                  รูปสินค้าและ QR ตัวอย่าง
scripts/                 คำสั่งสร้างตารางและ seed ข้อมูล
```

## การติดตั้งในเครื่อง

1. ติดตั้ง Node.js 18.17 ขึ้นไป หรือ Node.js 20+
2. สร้างไฟล์ `.env.local` จาก `.env.example`
3. ใส่ค่า `DATABASE_URL` ของ Postgres
4. ติดตั้ง dependencies

```bash
npm install
```

5. สร้างตารางฐานข้อมูล

```bash
npm run db:init
```

6. เพิ่มข้อมูลสินค้าตัวอย่าง

```bash
npm run db:seed
```

7. เริ่มรันโปรเจกต์

```bash
npm run dev
```

8. เปิดเบราว์เซอร์ที่

```text
http://localhost:3000
```

## ตารางฐานข้อมูล

ระบบจะสร้างตารางเหล่านี้ให้อัตโนมัติ:

- `products`
- `carts`
- `cart_items`
- `orders`
- `order_items`
- `payments`

## เส้นทางสำคัญ

- `/` หน้าแรก
- `/products` สินค้าทั้งหมด
- `/products/[slug]` รายละเอียดสินค้า
- `/cart` ตะกร้าสินค้า
- `/checkout` เช็กเอาท์
- `/payment/[orderId]` แจ้งชำระเงิน
- `/admin` ระบบแอดมิน

## Deploy ขึ้น Vercel

### 1. เตรียมฐานข้อมูล Postgres

เลือกผู้ให้บริการเช่น Neon หรือ Supabase แล้วคัดลอก connection string มาใส่ใน `DATABASE_URL`

ตัวอย่าง:

```env
DATABASE_URL=postgresql://username:password@host:5432/database?sslmode=require
```

### 2. อัปโหลดโค้ดขึ้น GitHub

```bash
git init
git add .
git commit -m "Initial Kai Computer store"
```

จากนั้น push ไป GitHub repository

### 3. Import โปรเจกต์เข้า Vercel

1. เข้า Vercel Dashboard
2. กด `Add New Project`
3. เลือก repository นี้จาก GitHub
4. Framework จะถูกตรวจจับเป็น `Next.js` อัตโนมัติ

### 4. ตั้งค่า Environment Variables ใน Vercel

เพิ่มตัวแปร:

- `DATABASE_URL`

ถ้าใช้ฐานข้อมูลภายนอกที่ต้องการ SSL ตามปกติ ไม่ต้องเพิ่ม `POSTGRES_SSL`

ถ้าใช้ฐานข้อมูล local หรือ internal ที่ไม่ต้องการ SSL:

- `POSTGRES_SSL=disable`

### 5. Build และ Deploy

Vercel จะรัน:

```bash
npm install
npm run build
```

หลัง deploy ครั้งแรก ให้สร้างตารางและ seed ข้อมูลจากเครื่อง local ของคุณโดยใช้ `DATABASE_URL` เดียวกับใน Vercel:

```bash
npm run db:init
npm run db:seed
```

### 6. เปิดใช้งานเว็บ

เมื่อ deploy สำเร็จ Vercel จะให้ URL เช่น:

```text
https://your-project.vercel.app
```

## หมายเหตุสำคัญ

- โปรเจกต์นี้เปลี่ยนจาก SQLite มาเป็น Postgres เพื่อให้เหมาะกับ Vercel
- หน้าแอดมินในตัวอย่างนี้ยังไม่มีระบบล็อกอิน เพื่อให้เริ่มต้นใช้งานและทดลองระบบได้เร็ว
- ตัวอย่างการชำระเงินใช้ QR และบัญชีจำลอง สามารถเปลี่ยนข้อมูลใน `lib/db.ts` ได้
- หากต้องการใช้งานจริง ควรเพิ่ม authentication, validation, upload สลิปจริง และระบบแจ้งเตือนแอดมิน
