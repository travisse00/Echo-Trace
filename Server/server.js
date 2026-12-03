const express = require('express')

const app = express()

const cors = require("cors")

require("dotenv").config()

app.use(express.json())

const uploadRoutes = require("./routes/uploadRoutes")

const logger = (req, res, next) => {
    console.log(`${req.method} ${req.url}`)
    next()
}

app.use(logger)

app.use(cors());

const PORT = process.env.PORT || 5001;


app.get("/", (req, res) => {
    res.send("Server running")
})

app.use("/api/upload", uploadRoutes)

app.listen(PORT, () => {
    console.log(`Server Listening on port ${PORT}`)
})