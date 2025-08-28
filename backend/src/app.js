const express = require("express");
const cookieParser = require("cookie-parser"); 
const dotenv = require("dotenv");
dotenv.config();

const { handle404Error, handleGlobalError, syncConfigHandler } = require("./middlewares");
const { v1Routes } = require("./routes/v1");
const { cors } = require("./config");
const path = require("path");
const app = express();

// Add request logging middleware
app.use((req, res, next) => {
  console.log(`REQUEST: ${req.method} ${req.originalUrl}`);
  next();
});

app.use(cors)
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(cookieParser());

// Test route - moved to top to avoid conflicts
app.get('/test', (req, res) => {
  console.log('TEST ENDPOINT HIT');
  res.json({ message: 'Test endpoint working', time: new Date().toISOString() });
});

app.use("/api/v1", v1Routes);

app.use((req, res, next) => {
  console.log(`[404] ${req.method} ${req.originalUrl} - Route not found, going to 404 handler`);
  next();
}, handle404Error);
app.use(handleGlobalError);

// Call syncConfigHandler in background without blocking the server
setImmediate(() => {
  syncConfigHandler().catch(error => {
    console.log("SYNC CONFIG: Failed to start:", error.message);
  });
});

module.exports = { app };
