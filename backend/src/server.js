import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import connectDB from './config/database.js';
import { initializeSocket } from './socket/socketHandler.js';
import logger from './utils/logger.js';

// Load environment variables
dotenv.config();

// Connect to database
connectDB();

// Create HTTP server
const httpServer = createServer(app);

// Initialize Socket.io
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
  }
});

// Initialize socket handlers
const socketEmitter = initializeSocket(io);

// Make socket emitter available globally
global.socketEmitter = socketEmitter;

// Start server
const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  logger.info(`API: http://localhost:${PORT}/api/${process.env.API_VERSION || 'v1'}`);
  logger.info(`Health check: http://localhost:${PORT}/healthz`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection: ${err.message}`);
  // Close server & exit process
  httpServer.close(() => process.exit(1));
});
