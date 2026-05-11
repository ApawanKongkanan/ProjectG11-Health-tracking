const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const PeriodLog = require('../models/PeriodLog');
const User = require('../models/User');

router.post('/save-log', verifyToken, async (req, res) => {
    try {
        const userId = req.user._id;
        const { lastDate, duration, mood, pillCount } = req.body;

        const user = await User.findById(userId);
        if (!user || user.biologicalSex === 'Male') {
            return res.status(403).json({
                success: false,
                message: "This feature is for female users only"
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
        res.status(200).json({ success: true, message: "Saved successfully" });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;