
const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')
const User = require('../models/User')

const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization

    if (
        !authHeader ||
        !authHeader.startsWith('Bearer ')
    ) {
        return res.status(401).json({
            message: 'Not authorized, no token'
        })
    }

    const token = authHeader.slice(7).trim()

    if (!token) {
        return res.status(401).json({
            message: 'Not authorized, no token'
        })
    }

    let decoded

    try {
        decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ['HS256']
            }
        )
    } catch (error) {
        return res.status(401).json({
            message: 'Invalid or expired token'
        })
    }

    if (
        typeof decoded.sub !== 'string' ||
        !mongoose.isValidObjectId(decoded.sub)
    ) {
        return res.status(401).json({
            message: 'Invalid token subject'
        })
    }

    try {
        const user = await User.findById(decoded.sub)

        if (!user) {
            return res.status(401).json({
                message: 'User no longer exists'
            })
        }

        req.user = user

        next()

    } catch (error) {
        console.error('Authentication error:', error.message)

        return res.status(500).json({
            message: 'Authentication service failed'
        })
    }
}

module.exports = protect
