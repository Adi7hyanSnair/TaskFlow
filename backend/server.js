require('dotenv').config()

const express = require("express");
const cors = require("cors");
const connectDB = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');

const app = express(); //creates Express application

const PORT = process.env.PORT || 5000

// middleware
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("TaskFlow Backend is running");
});

app.use('/api/tasks', taskRoutes)

// app.listen(5000, () => {
//     console.log("Server running on port 5000");
// });

const startServer = async () => {
    await connectDB()

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`)
    })
}

startServer()