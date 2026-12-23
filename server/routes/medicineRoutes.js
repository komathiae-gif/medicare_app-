const express = require('express')
const Medicine = require('../models/Medicine')
const jwt = require('jsonwebtoken')

const router = express.Router()

// Authentication Middleware
const protect = (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1]

        if (!token) {
            return res.status(401).json({
                message: 'No token provided'
            })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        req.userId = decoded.id
        next()

    } catch (error) {
        res.status(401).json({
            message: 'Invalid token'
        })
    }
}

// ADD MEDICINE
router.post('/', protect, async (req, res) => {
    try {
        const medicine = await Medicine.create({
            ...req.body,
            user: req.userId
        })

        res.status(201).json({
            message: 'Medicine added successfully',
            medicine
        })

    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// GET MEDICINES
router.get('/', protect, async (req, res) => {
    try {
        const medicines = await Medicine.find({
            user: req.userId
        })

        res.json(medicines)

    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// EDIT MEDICINE
router.put('/:id', protect, async (req, res) => {
    try {
        const medicine = await Medicine.findOneAndUpdate(
            { _id: req.params.id, user: req.userId },
            req.body,
            { new: true, runValidators: true }
        )

        if (!medicine) {
            return res.status(404).json({
                message: 'Medicine not found'
            })
        }

        res.json({
            message: 'Medicine updated successfully',
            medicine
        })

    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// DELETE MEDICINE
router.delete('/:id', protect, async (req, res) => {
    try {
        const medicine = await Medicine.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        })

        if (!medicine) {
            return res.status(404).json({
                message: 'Medicine not found'
            })
        }

        res.json({ message: 'Medicine deleted successfully' })

    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

// MARK AS TAKEN
router.patch('/:id/taken', protect, async (req, res) => {
    try {
        const medicine = await Medicine.findOneAndUpdate(
            { _id: req.params.id, user: req.userId },
            { status: 'Taken' },
            { new: true }
        )

        if (!medicine) {
            return res.status(404).json({
                message: 'Medicine not found'
            })
        }

        res.json({
            message: 'Medicine marked as Taken',
            medicine
        })

    } catch (error) {
        res.status(500).json({ message: error.message })
    }
})

module.exports = router