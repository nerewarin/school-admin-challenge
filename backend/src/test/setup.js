// Jest setup file for backend tests
require('dotenv').config({ path: '.env' });

// Increase timeout for database operations
jest.setTimeout(10000);

// Mock console.log to reduce noise in tests
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};
