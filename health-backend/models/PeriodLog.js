const mongoose = require('mongoose');

const periodLogSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String }, // เพิ่มฟิลด์นี้เข้าไปเพื่อเก็บชื่อคนบันทึก
    lastDate: { type: Date, required: true },
    duration: { type: Number, default: 5 },
    mood: { type: String, enum: ['😊', '😡', '😢', '😴'] },
    pillCount: { type: Number },
    dateRecorded: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PeriodLog', periodLogSchema);