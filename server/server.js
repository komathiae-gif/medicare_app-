const express = require('express')
const mongoose = require('mongoose')
const authRoutes = require('./authRoutes')
const medicineRoutes = require('./medicineRoutes')
const cors = require('cors')
require('dotenv').config()

const app = express()

app.use(cors())
app.use(express.json())
app.use('/api/auth', authRoutes)
app.use('/api/medicines', medicineRoutes)

app.get('/', (req, res) => {
    res.send('MediCare+ Backend Server is Running!')
})

const PORT = process.env.PORT || 5000

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB Connected Successfully')

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`)
        })
    })
    .catch((error) => {
        console.log('MongoDB Connection Error:', error.message)
    })