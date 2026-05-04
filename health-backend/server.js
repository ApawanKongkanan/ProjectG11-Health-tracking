require('dotenv').config(); 
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI); 
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const periodRoutes = require('./routes/period'); 
const app = express();

// Middleware
app.use(cors());
app.use(express.json()); 

// เชื่อมต่อ MongoDB Local[cite: 1]
mongoose.connect('mongodb://localhost:27017/health_tracking_db')
    .then(() => console.log(' MongoDB Connected!'))
    .catch(err => console.log('Connection Error:', err));

// เรียกใช้งาน Route ที่สร้างไว้
app.use('/api/auth', authRoutes); // ทุกอย่างใน auth.js จะขึ้นต้นด้วย /api/auth[cite: 1]
app.use('/api/period', periodRoutes);
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});