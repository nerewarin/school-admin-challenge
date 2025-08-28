const express = require("express");
const cookieParser = require("cookie-parser"); 
const dotenv = require("dotenv");
dotenv.config();

const { handle404Error, handleGlobalError } = require("./middlewares");
const { v1Routes } = require("./routes/v1");
const { cors, features } = require("./config");
const path = require("path");
const app = express();

// Add request logging middleware with feature flag support
app.use((req, res, next) => {
  if (features.enableAdvancedLogging) {
    console.log(`REQUEST: ${req.method} ${req.originalUrl}`);
    console.log(`TIMESTAMP: ${new Date().toISOString()}`);
    console.log(`LOG_LEVEL: ${features.logLevel}`);
  }
  next();
});

app.use(cors)
app.use(express.json({ limit: features.maxRequestSize }));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(cookieParser());

// Test route - moved to top to avoid conflicts
app.get('/test', (req, res) => {
  console.log('TEST ENDPOINT HIT');
  res.json({ 
    message: 'Test endpoint working', 
    time: new Date().toISOString(),
    features: {
      advancedLogging: features.enableAdvancedLogging,
      logLevel: features.logLevel,
      analytics: features.enableAnalytics
    }
  });
});

app.use("/api/v1", v1Routes);

app.use((req, res, next) => {
  console.log(`[404] ${req.method} ${req.originalUrl} - Route not found, going to 404 handler`);
  next();
}, handle404Error);
app.use(handleGlobalError);

module.exports = { app };
