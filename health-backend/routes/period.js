const express = require('express');
const router = express.Router();
const PeriodLog = require('../models/PeriodLog');
const User = require('../models/User');

// บันทึกข้อมูล (เช็คเพศก่อน)
router.post('/save-log', async (req, res) => {
    try {
        const { userId, userName, lastDate, duration, mood, pillCount } = req.body; // ✨ รับ userName มาด้วย

        const user = await User.findById(userId);
        if (!user || user.biologicalSex === 'Male') {
            return res.status(403).json({ 
                success: false, 
                message: "ฟีเจอร์นี้สำหรับผู้ใช้งานระบุเพศหญิงเท่านั้น" 
            });
        }

        const newLog = new PeriodLog({
            userId,
            userName, // ✨ บันทึกชื่อลงไปใน Log ด้วย
            lastDate,
            duration,
            mood,
            pillCount
        });

        await newLog.save();
        res.status(200).json({ success: true, message: "บันทึกสำเร็จ" });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});


module.exports = router;