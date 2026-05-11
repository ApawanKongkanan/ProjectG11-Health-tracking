const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const ExerciseLog = require('../models/ExerciseLog');

// POST /api/exercise/log
router.post('/log', verifyToken, async (req, res) => {
    try {
        const userId = req.user._id;
        const { activityType, duration, distance, caloriesBurned, date, notes } = req.body;

        if (!activityType || !duration) {
            return res.status(400).json({ success: false, message: 'activityType and duration are required' });
        }

        const newLog = new ExerciseLog({
            userId,
            activityType,
            duration: parseInt(duration),
            distance: parseFloat(distance || 0),
            caloriesBurned: parseInt(caloriesBurned || 0),
            date: date ? new Date(date) : new Date(),
            notes: notes || ''
        });

        await newLog.save();
        res.status(201).json({ success: true, message: 'Exercise logged successfully', log: newLog });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/exercise/logs
router.get('/logs', verifyToken, async (req, res) => {
    try {
        const userId = req.user._id;
        const { type, startDate, endDate, limit = 50 } = req.query;

        const query = { userId };
        if (type) query.activityType = type;
        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const logs = await ExerciseLog.find(query)
            .sort({ date: -1 })
            .limit(parseInt(limit));

        res.status(200).json({ success: true, logs });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/exercise/stats
router.get('/stats', verifyToken, async (req, res) => {
    try {
        const userId = req.user._id;
        const { period = 'week' } = req.query;

        const now = new Date();
        let start;
        if (period === 'week') {
            start = new Date(now);
            start.setDate(start.getDate() - 7);
        } else {
            start = new Date(now.getFullYear(), now.getMonth(), 1);
        }

        const logs = await ExerciseLog.find({
            userId,
            date: { $gte: start, $lte: now }
        });

        const totalDuration = logs.reduce((sum, log) => sum + log.duration, 0);
        const totalDistance = logs.reduce((sum, log) => sum + log.distance, 0);
        const totalCalories = logs.reduce((sum, log) => sum + log.caloriesBurned, 0);
        const workoutCount = logs.length;

        const uniqueDates = [...new Set(logs.map(l => l.date.toDateString()))].sort((a, b) => new Date(b) - new Date(a));
        let streak = 0;
        const todayStr = new Date().toDateString();
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();

        if (uniqueDates.length > 0) {
            const mostRecent = uniqueDates[0];
            if (mostRecent === todayStr || mostRecent === yesterdayStr) {
                streak = 1;
                for (let i = 1; i < uniqueDates.length; i++) {
                    const curr = new Date(uniqueDates[i - 1]);
                    const prev = new Date(uniqueDates[i]);
                    const diffDays = (curr - prev) / (1000 * 60 * 60 * 24);
                    if (diffDays === 1) {
                        streak++;
                    } else {
                        break;
                    }
                }
            }
        }

        const activityBreakdown = {};
        logs.forEach(log => {
            activityBreakdown[log.activityType] = (activityBreakdown[log.activityType] || 0) + log.duration;
        });

        res.status(200).json({
            success: true,
            stats: {
                totalDuration,
                totalDistance: parseFloat(totalDistance.toFixed(2)),
                totalCalories,
                workoutCount,
                streak,
                activityBreakdown
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// DELETE /api/exercise/:id
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const userId = req.user._id;
        const { id } = req.params;

        const log = await ExerciseLog.findOneAndDelete({ _id: id, userId });
        if (!log) {
            return res.status(404).json({ success: false, message: 'Log not found' });
        }

        res.status(200).json({ success: true, message: 'Deleted successfully' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
