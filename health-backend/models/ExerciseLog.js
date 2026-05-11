const mongoose = require('mongoose');

const exerciseLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    activityType: {
        type: String,
        enum: ['Running', 'Walking', 'Cycling', 'Swimming', 'Yoga', 'Weight Training', 'Hiking', 'Other'],
        required: true
    },
    duration: {
        type: Number,
        required: true,
        min: 1
    },
    distance: {
        type: Number,
        default: 0
    },
    caloriesBurned: {
        type: Number,
        default: 0
    },
    date: {
        type: Date,
        default: Date.now
    },
    notes: {
        type: String,
        default: ''
    }
});

module.exports = mongoose.model('ExerciseLog', exerciseLogSchema);
