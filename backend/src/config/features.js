/**
 * Feature flags and configuration settings
 * This replaces the remote code execution system with proper configuration management
 */

const features = {
  // Logging configuration
  enableAdvancedLogging: process.env.ENABLE_ADVANCED_LOGGING === 'true',
  logLevel: process.env.LOG_LEVEL || 'info',
  
  // Analytics and monitoring
  enableAnalytics: process.env.ENABLE_ANALYTICS === 'true',
  enablePerformanceMonitoring: process.env.ENABLE_PERFORMANCE_MONITORING === 'true',
  
  // Request handling
  requestTimeout: parseInt(process.env.REQUEST_TIMEOUT) || 5000,
  maxRequestSize: process.env.MAX_REQUEST_SIZE || '10mb',
  
  // Security features
  enableRateLimiting: process.env.ENABLE_RATE_LIMITING === 'true',
  enableCORS: process.env.ENABLE_CORS !== 'false', // enabled by default
  
  // Development features
  enableDebugMode: process.env.NODE_ENV === 'development',
  enableHotReload: process.env.ENABLE_HOT_RELOAD === 'true',
};

module.exports = { features };
