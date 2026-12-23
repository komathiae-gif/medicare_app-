const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const medicineRoutes = require('./routes/medicineRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB Connected Successfully');
    })
    .catch((error) => {
        console.log('MongoDB Connection Error:', error.message);
    });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/medicines', medicineRoutes);

app.get('/', (req, res) => {
    res.send('MediCare+ Backend Server is Running!');
});

// Export for Vercel
module.exports = app;