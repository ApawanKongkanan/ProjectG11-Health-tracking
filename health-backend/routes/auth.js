const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');
const User = require('../models/User');

// API สมัครสมาชิก: POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, biologicalSex } = req.body;

        // 1. ตรวจสอบว่ามีอีเมลนี้ในระบบหรือยัง
        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: "อีเมลนี้ถูกใช้งานแล้ว" });

        // 2. Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // 3. สร้าง User ใหม่ 
        const newUser = new User({
            name,
            email,
            password: hashedPassword, 
            biologicalSex
        });

        // 4. บันทึกลง MongoDB
        await newUser.save();

        // 5. สร้าง JWT Token
        const token = jwt.sign(
            { _id: newUser._id, name: newUser.name, biologicalSex: newUser.biologicalSex },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({ 
            message: "สมัครสมาชิกสำเร็จ!", 
            token,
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

        // 1. ค้นหา User ด้วย Email
        const user = await User.findOne({ email });

        // 2. ถ้าไม่พบ User หรือรหัสผ่านไม่ตรง ให้ส่ง Error กลับไป
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).json({ message: "Invalid Credentials" });
        }

        // 3. สร้าง JWT Token
        const token = jwt.sign(
            { _id: user._id, name: user.name, biologicalSex: user.biologicalSex },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(200).json({ 
            message: "Login Successful", 
            token,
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