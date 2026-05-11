const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    goalType: {
        type: String,
        enum: ['daily_exercise_min', 'daily_calories', 'daily_distance_km', 'weekly_workouts', 'weekly_distance_km'],
        required: true
    },
    targetValue: {
        type: Number,
        required: true,
        min: 1
    },
    period: {
        type: String,
        enum: ['daily', 'weekly'],
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
});

module.exports = mongoose.model('Goal', goalSchema);
