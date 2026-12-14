const { rateLimit } = require('express-rate-limit')

// General API rate limiter
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,

    standardHeaders: true,
    legacyHeaders: false,

    message: {
        message: 'Too many requests. Please try again later.'
    }
})

// Stricter authentication rate limiter
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,

    standardHeaders: true,
    legacyHeaders: false,

    message: {
        message: 'Too many authentication attempts. Please try again later.'
    }
})

module.exports = {
    apiLimiter,
    authLimiter
}