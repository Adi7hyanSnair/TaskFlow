require('dotenv').config()

const express = require('express')
const cors = require('cors')

const connectDB = require('./config/db')
const User = require('./models/User')

const taskRoutes = require('./routes/taskRoutes')
const authRoutes = require('./routes/authRoutes')

const app = express()

app.use(cors({
    origin: 'http://localhost:5173'
}))

app.use(express.json())

app.get('/', (req, res) => {
    res.send('TaskFlow Backend is Running')
})

app.use('/api/auth', authRoutes)

app.use('/api/tasks', taskRoutes)

const PORT = process.env.PORT || 5000

const startServer = async () => {
    try {
        if (
            !process.env.JWT_SECRET ||
            process.env.JWT_SECRET.length < 32
        ) {
            throw new Error(
                'A strong JWT_SECRET is required'
            )
        }

        await connectDB()

        // Wait for the User model's configured indexes
        await User.init()

        app.listen(PORT, () => {
            console.log(
                `Server running on port ${PORT}`
            )
        })

    } catch (error) {
        console.error(
            'Server startup failed:',
            error.message
        )

        process.exit(1)
    }
}

startServer()