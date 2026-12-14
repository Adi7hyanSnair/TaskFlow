
require('dotenv').config()

const app = require('./app')
const connectDB = require('./config/db')
const User = require('./models/User')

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

        // Ensure configured User indexes are initialized
        await User.init()

        app.listen(PORT, '0.0.0.0', () => {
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
