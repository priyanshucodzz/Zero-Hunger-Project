import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import logger from '../utils/logger.js';

// Store user socket mappings
const userSockets = new Map(); // userId -> socketId
const geoSubscriptions = new Map(); // socketId -> { lat, lng, radiusKm, roles }

export const initializeSocket = (io) => {
  // Socket.io authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.user = user;
      next();
    } catch (error) {
      logger.error(`Socket authentication error: ${error.message}`);
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    userSockets.set(userId, socket.id);

    logger.info(`User connected: ${userId} (socket: ${socket.id})`);

    // Join user-specific room
    socket.join(`user-${userId}`);

    // Subscribe to geo-based updates
    socket.on('subscribe:geo', (data) => {
      const { lat, lng, radiusKm = 10, roles = [] } = data;

      geoSubscriptions.set(socket.id, { lat, lng, radiusKm, roles });
      
      logger.info(`User ${userId} subscribed to geo updates: ${lat},${lng} (${radiusKm}km)`);

      socket.emit('subscribed', {
        message: 'Subscribed to geo updates',
        area: { lat, lng, radiusKm }
      });
    });

    // Unsubscribe from geo updates
    socket.on('unsubscribe:geo', () => {
      geoSubscriptions.delete(socket.id);
      logger.info(`User ${userId} unsubscribed from geo updates`);
    });

    // Volunteer location update
    socket.on('delivery:location:update', async (data) => {
      const { deliveryId, lat, lng } = data;

      // Broadcast to relevant users (donor, receiver)
      io.emit('delivery:location', {
        deliveryId,
        lat,
        lng,
        timestamp: new Date()
      });

      logger.info(`Location update for delivery ${deliveryId}: ${lat},${lng}`);
    });

    // Disconnect
    socket.on('disconnect', () => {
      userSockets.delete(userId);
      geoSubscriptions.delete(socket.id);
      logger.info(`User disconnected: ${userId}`);
    });
  });

  return {
    // Emit to specific user
    emitToUser: (userId, event, data) => {
      const socketId = userSockets.get(userId.toString());
      if (socketId) {
        io.to(`user-${userId}`).emit(event, data);
      }
    },

    // Emit to users within geo radius
    emitToGeoArea: (lat, lng, event, data) => {
      geoSubscriptions.forEach((subscription, socketId) => {
        const distance = calculateSimpleDistance(
          lat, lng,
          subscription.lat, subscription.lng
        );

        if (distance <= subscription.radiusKm) {
          io.to(socketId).emit(event, data);
        }
      });
    },

    // Broadcast to all connected users
    broadcast: (event, data) => {
      io.emit(event, data);
    }
  };
};

// Simple distance calculation (Haversine)
function calculateSimpleDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees) {
  return degrees * (Math.PI / 180);
}
