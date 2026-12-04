const express = require('express')
const cors = require("cors")
const rateLimit = require("express-rate-limit")

require("dotenv").config()

const app = express()

app.disable("x-powered-by")

// FIX: Disabled the Express fingerprint header to avoid advertising the server stack.
const uploadRoutes = require("./routes/uploadRoutes")

const logger = (req, res, next) => {
    console.log(`${req.method} ${req.url}`)
    next()
}

const defaultOrigins = [
    "https://echo-trace-pi.vercel.app/",
];

const allowedOrigins = (process.env.CLIENT_ORIGIN || defaultOrigins.join(","))
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

// FIX: Stripped trailing slashes from allowed origins. Browser Origin headers never include a trailing slash, so "https://example.com/" would never match and every production request would be rejected by CORS.

const corsOptions = {
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes("*") || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        const error = new Error(`Origin ${origin} is not allowed by CORS.`);
        error.status = 403;
        return callback(error);
    },
};

// FIX: Replaced wildcard CORS with an explicit allowlist so arbitrary websites cannot call the transcription API.
const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message: "Too many requests. Please try again in a minute." },
});

// FIX: Added rate limiting to protect the paid AssemblyAI key from abuse and accidental polling floods.
app.set("trust proxy", 1)

// FIX: Trusted Render's single reverse-proxy hop so rate limiting sees the real client IP instead of the proxy IP, and express-rate-limit does not reject the forwarded header.

app.use(express.json({ limit: "1mb" }))

app.use(logger)

app.use(cors(corsOptions))

app.use("/api", apiLimiter)

const PORT = Number(process.env.PORT) || 5001;


app.get("/", (req, res) => {
    res.send("Server running")
})

app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok" })
})

// FIX: Added a lightweight health endpoint for deployment checks without touching the paid transcription API.
app.use("/api/upload", uploadRoutes)

app.use((req, res) => {
    res.status(404).json({ message: "Route not found." })
})

// FIX: Returned JSON for unknown routes so the React client never receives an HTML 404 page.
app.use((err, req, res, next) => {
    console.error(`${req.method} ${req.url} failed:`, err.message);

    if (err.name === "MulterError") {
        const message = err.code === "LIMIT_FILE_SIZE"
            ? "File must be 25 MB or smaller."
            : "The upload could not be processed.";
        return res.status(400).json({ message });
    }

    const status = err.status || 500;
    return res.status(status).json({
        message: status >= 500 ? "Internal server error" : err.message,
    });
})

// FIX: Added a JSON error handler for Multer/CORS failures so upload and origin errors reach the client in a consistent format.
app.listen(PORT, () => {
    console.log(`Server Listening on port ${PORT}`)
})
