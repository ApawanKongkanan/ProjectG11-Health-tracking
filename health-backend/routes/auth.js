const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');
const User = require('../models/User');

// POST /api/auth/register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, biologicalSex } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ message: "Email already in use" });

        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            biologicalSex
        });

        await newUser.save();

        const token = jwt.sign(
            { _id: newUser._id, name: newUser.name, biologicalSex: newUser.biologicalSex },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(201).json({
            message: "Registration successful!",
            token,
            user: {
                _id: newUser._id,
                name: newUser.name,
                biologicalSex: newUser.biologicalSex
            }
        });

    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(400).json({ message: "Invalid Credentials" });
        }

        const token = jwt.sign(
            { _id: user._id, name: user.name, biologicalSex: user.biologicalSex },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.status(200).json({
            message: "Login Successful",
            token,
            user: {
                _id: user._id,
                name: user.name,
                biologicalSex: user.biologicalSex
            }
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

module.exports = router;