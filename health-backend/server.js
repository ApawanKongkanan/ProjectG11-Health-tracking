require('dotenv').config(); 
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const periodRoutes = require('./routes/period'); 
const moodRoutes = require('./routes/mood');

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); 

// การเชื่อมต่อ MongoDB (เลือกใช้อย่างใดอย่างหนึ่ง)
// ผมแนะนำให้ใช้ค่าจาก .env ถ้าไม่มีให้ใช้ค่าสำรอง (Fallback)
const dbURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/health_tracking';

mongoose.connect(dbURI)
    .then(() => console.log('✅ MongoDB Connected!'))
    .catch(err => console.log('❌ Connection Error:', err));

// เรียกใช้งาน Route
app.use('/api/auth', authRoutes);
app.use('/api/period', periodRoutes);
app.use('/api/mood', moodRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});
