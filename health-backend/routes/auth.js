const express = require('express');
const router = express.Router();
const User = require('../models/User'); // ดึง Model ที่คุณทำไว้มาใช้

// API สมัครสมาชิก: POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, biologicalSex } = req.body;

        // 1. ตรวจสอบว่ามีอีเมลนี้ในระบบหรือยัง
        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: "อีเมลนี้ถูกใช้งานแล้ว" });

        // 2. สร้าง User ใหม่ 
        const newUser = new User({
            name,
            email,
            password, 
            biologicalSex
        });

        // 3. บันทึกลง MongoDB
await newUser.save();

        res.status(201).json({ 
            message: "สมัครสมาชิกสำเร็จ!", 
            user: { 
                _id: newUser._id,
                name: newUser.name, 
                biologicalSex: newUser.biologicalSex 
            } 
        });

    } catch (err) {
        res.status(500).json({ message: "เซิร์ฟเวอร์ขัดข้อง", error: err.message });
    }
});

// API เข้าสู่ระบบ: POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. ค้นหา User ด้วย Email และ Password 
        const user = await User.findOne({ email: email, password: password });

        // 2. ถ้าไม่พบ User ให้ส่ง Error กลับไป
        if (!user) {
            return res.status(400).json({ message: "Invalid Credentials" });
        }

        // 3. ถ้าพบ User ให้ส่งข้อมูลสำเร็จกลับไป
        res.status(200).json({ 
            message: "Login Successful", 
            user: { 
                _id: user._id,
                name: user.name, 
                biologicalSex: user.biologicalSex 
            } 
        });
    } catch (err) {
        res.status(500).json({ message: "เซิร์ฟเวอร์ขัดข้อง", error: err.message });
    }
});

module.exports = router;