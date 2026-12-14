
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')

const taskRoutes = require('./routes/taskRoutes')
const authRoutes = require('./routes/authRoutes')

const {
    apiLimiter,
    authLimiter
} = require('./middleware/rateLimiter')

const {
    notFound,
    errorHandler
} = require('./middleware/errorMiddleware')

const app = express()

// Configure trusted reverse proxies
const trustProxy = Number(process.env.TRUST_PROXY || 0)

app.set('trust proxy', trustProxy)

// Security headers
app.use(helmet())

// CORS configuration
const allowedOrigins = (
    process.env.CLIENT_URL || 'http://localhost:5173'
)
    .split(',')
    .map((origin) => origin.trim())

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true)
        }

        const error = new Error('Origin not allowed by CORS')
        error.statusCode = 403

        return callback(error)
    }
}))

// Parse JSON request bodies
app.use(express.json({
    limit: '10kb'
}))

// General API rate limiting
if (process.env.NODE_ENV !== 'test') {
    app.use('/api', apiLimiter)

    app.use('/api/auth/login', authLimiter)
    app.use('/api/auth/register', authLimiter)
}

// Root route
app.get('/', (req, res) => {
    res.send('TaskFlow Backend is Running')
})

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        uptime: process.uptime()
    })
})

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)

// Error middleware must come after routes
app.use(notFound)
app.use(errorHandler)

module.exports = app
