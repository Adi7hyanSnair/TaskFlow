
const User = require('../models/User')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const generateToken = (id) => {
    return jwt.sign(
        {},
        process.env.JWT_SECRET,
        {
            subject: id.toString(),
            expiresIn: process.env.JWT_EXPIRES_IN || '1h',
            algorithm: 'HS256'
        }
    )
}

// Register a new user
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body || {}

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({
                message: 'All fields are required'
            })
        }

        const cleanName = name.trim()
        const cleanEmail = email.trim().toLowerCase()

        if (
            !cleanName ||
            cleanName.length > 100 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
        ) {
            return res.status(400).json({
                message: 'Invalid name or email'
            })
        }

        if (
            password.length < 8 ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Password must have at least 8 characters and at most 72 bytes'
            })
        }

        const existingUser = await User.findOne({
            email: cleanEmail
        })

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already registered'
            })
        }

        const hashedPassword = await bcrypt.hash(
            password,
            12
        )

        const user = await User.create({
            name: cleanName,
            email: cleanEmail,
            password: hashedPassword
        })

        return res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id)
        })

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Email already registered'
            })
        }

        console.error('Registration error:', error.message)

        return res.status(500).json({
            message: 'Registration failed'
        })
    }
}

// Login an existing user
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body || {}

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                message: 'Invalid email or password input'
            })
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select('+password')

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        )

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            })
        }

        return res.status(200).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            token: generateToken(user._id)
        })

    } catch (error) {
        console.error('Login error:', error.message)

        return res.status(500).json({
            message: 'Login failed'
        })
    }
}

// Retrieve the authenticated user
const getMe = (req, res) => {
    return res.status(200).json({
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email
    })
}

module.exports = {
    registerUser,
    loginUser,
    getMe
}
