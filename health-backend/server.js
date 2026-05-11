require('dotenv').config(); 
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const periodRoutes = require('./routes/period');
const exerciseRoutes = require('./routes/exercise');
const goalRoutes = require('./routes/goals'); 

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(express.json()); 

const dbURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/health_tracking';

mongoose.connect(dbURI)
    .then(() => console.log('✅ MongoDB Connected!'))
    .catch(err => console.log('❌ Connection Error:', err));

app.use('/api/auth', authRoutes);
app.use('/api/period', periodRoutes);
app.use('/api/exercise', exerciseRoutes);
app.use('/api/goals', goalRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});