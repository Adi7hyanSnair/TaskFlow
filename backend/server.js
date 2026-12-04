const express = require("express");
const cors = require("cors");

const app = express(); //creates Express application

// middleware
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("TaskFlow Backend is running");
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});