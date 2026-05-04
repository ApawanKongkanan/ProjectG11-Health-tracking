# ProjectG11-Health-tracking
การตั้งค่าระบบ (Setup)
Database: ใช้ MongoDB (Local Connection ผ่าน MongoDB Compass)

Environment Variables: มีการแยกค่ากำหนดการเชื่อมต่อไว้ในไฟล์ .env (ให้คัดลอกตัวอย่างจาก .env.example มาใช้งาน)

โครงสร้างฐานข้อมูลและการจัดการข้อมูล
Denormalization Technique: ในคอลเลกชัน periodlogs มีการเก็บทั้ง userId และ userName ไว้ด้วยกัน เพื่อลดภาระการ Join Table และช่วยให้สามารถตรวจสอบข้อมูล (Debug) ใน MongoDB Compass ได้รวดเร็วขึ้น

Data Integrity: ข้อมูลทุกชุดจะถูกผูกเข้ากับ ID ของผู้ใช้งานที่ล็อกอินอยู่ในขณะนั้น เพื่อป้องกันการเข้าถึงข้อมูลข้ามบัญชี

วิธีการรันส่วนงานนี้
เปิด MongoDB Compass และเชื่อมต่อที่ mongodb://localhost:27017

สร้างไฟล์ .env ในโฟลเดอร์ health-backend แล้วใส่ค่า:
MONGODB_URI=mongodb://localhost:27017/HealthTrackingDB

รัน npm install ทั้งในส่วนของ Frontend และ Backend

ใช้คำสั่ง npm start เพื่อเริ่มทำงาน
