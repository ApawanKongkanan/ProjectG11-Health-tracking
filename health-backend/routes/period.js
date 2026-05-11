const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const PeriodLog = require('../models/PeriodLog');
const User = require('../models/User');

// บันทึกข้อมูล (เช็คเพศก่อน)
router.post('/save-log', verifyToken, async (req, res) => {
    try {
        const userId = req.user._id;
        const { lastDate, duration, mood, pillCount } = req.body;

        const user = await User.findById(userId);
        if (!user || user.biologicalSex === 'Male') {
            return res.status(403).json({
                success: false,
                message: "ฟีเจอร์นี้สำหรับผู้ใช้งานระบุเพศหญิงเท่านั้น"
            });
        }

        const newLog = new PeriodLog({
            userId,
            userName: user.name,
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