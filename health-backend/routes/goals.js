const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const Goal = require('../models/Goal');
const ExerciseLog = require('../models/ExerciseLog');

// POST /api/goals - create or update a goal
router.post('/', verifyToken, async (req, res) => {
    try {
        const userId = req.user._id;
        const { goalType, targetValue, period } = req.body;

        if (!goalType || !targetValue || !period) {
            return res.status(400).json({ success: false, message: 'goalType, targetValue, and period are required' });
        }

        // Deactivate existing goal of same type
        await Goal.updateMany(
            { userId, goalType, isActive: true },
            { isActive: false }
        );

        const newGoal = new Goal({ userId, goalType, targetValue: parseFloat(targetValue), period });
        await newGoal.save();

        res.status(201).json({ success: true, message: 'Goal set successfully', goal: newGoal });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/goals - get active goals
router.get('/', verifyToken, async (req, res) => {
    try {
        const userId = req.user._id;
        const goals = await Goal.find({ userId, isActive: true });
        res.status(200).json({ success: true, goals });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// GET /api/goals/progress - compute progress from ExerciseLog
router.get('/progress', verifyToken, async (req, res) => {
    try {
        const userId = req.user._id;
        const now = new Date();

        // Today boundaries
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const todayEnd = new Date(todayStart);
        todayEnd.setDate(todayEnd.getDate() + 1);

        // Week boundaries
        const weekStart = new Date(now);
        weekStart.setDate(weekStart.getDate() - 6);
        weekStart.setHours(0, 0, 0, 0);

        const todayLogs = await ExerciseLog.find({ userId, date: { $gte: todayStart, $lt: todayEnd } });
        const weekLogs = await ExerciseLog.find({ userId, date: { $gte: weekStart, $lte: now } });

        const dailyExerciseMin = todayLogs.reduce((s, l) => s + l.duration, 0);
        const dailyCalories = todayLogs.reduce((s, l) => s + l.caloriesBurned, 0);
        const dailyDistance = parseFloat(todayLogs.reduce((s, l) => s + l.distance, 0).toFixed(2));
        const weeklyWorkouts = weekLogs.length;
        const weeklyDistance = parseFloat(weekLogs.reduce((s, l) => s + l.distance, 0).toFixed(2));

        const goals = await Goal.find({ userId, isActive: true });

        const progress = goals.map(g => {
            let current = 0;
            if (g.goalType === 'daily_exercise_min') current = dailyExerciseMin;
            else if (g.goalType === 'daily_calories') current = dailyCalories;
            else if (g.goalType === 'daily_distance_km') current = dailyDistance;
            else if (g.goalType === 'weekly_workouts') current = weeklyWorkouts;
            else if (g.goalType === 'weekly_distance_km') current = weeklyDistance;

            const pct = Math.min(100, Math.round((current / g.targetValue) * 100));
            return {
                goalType: g.goalType,
                targetValue: g.targetValue,
                currentValue: current,
                period: g.period,
                percent: pct,
                completed: current >= g.targetValue
            };
        });

        res.status(200).json({ success: true, progress });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// DELETE /api/goals/:id - deactivate a goal
router.delete('/:id', verifyToken, async (req, res) => {
    try {
        const userId = req.user._id;
        const { id } = req.params;
        const goal = await Goal.findOneAndUpdate(
            { _id: id, userId },
            { isActive: false },
            { new: true }
        );
        if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
        res.status(200).json({ success: true, message: 'Goal removed' });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
});

module.exports = router;
