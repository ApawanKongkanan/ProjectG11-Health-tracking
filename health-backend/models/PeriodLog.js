const mongoose = require('mongoose'); // <--- สำคัญมาก: ต้องมีบรรทัดนี้

const periodLogSchema = new mongoose.Schema({
    userId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    userName: { type: String }, 
    lastDate: { type: Date, required: true },
    duration: { type: Number, default: 5 },
    mood: { type: String, enum: ['😊', '😡', '😢', '😴'] },
    pillCount: { type: Number },
    dateRecorded: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PeriodLog', periodLogSchema);