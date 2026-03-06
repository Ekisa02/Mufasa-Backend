const logger = require('../utils/logger');

class WebSocketService {
  constructor() {
    this.io = null;
    this.userSockets = new Map();
  }

  initialize(io) {
    this.io = io;
    
    io.on('connection', (socket) => {
      logger.info(`New WebSocket connection: ${socket.id}`);

      // Authenticate user
      socket.on('authenticate', (token) => {
        try {
          // Verify JWT and get user ID
          const userId = this.verifyToken(token);
          this.userSockets.set(userId, socket.id);
          socket.userId = userId;
          
          logger.info(`User ${userId} authenticated on socket ${socket.id}`);
          
          socket.emit('authenticated', { success: true });
        } catch (error) {
          socket.emit('authenticated', { success: false });
        }
      });

      // Join room for specific bot updates
      socket.on('subscribe', (topic) => {
        socket.join(topic);
        logger.info(`Socket ${socket.id} subscribed to ${topic}`);
      });

      // Handle disconnection
      socket.on('disconnect', () => {
        if (socket.userId) {
          this.userSockets.delete(socket.userId);
        }
        logger.info(`Socket disconnected: ${socket.id}`);
      });
    });
  }

  verifyToken(token) {
    // In production, verify JWT and return user ID
    // For demo, return mock user ID
    return 'user_' + Math.random().toString(36).substr(2, 9);
  }

  broadcastToUser(userId, event, data) {
    const socketId = this.userSockets.get(userId);
    if (socketId && this.io) {
      this.io.to(socketId).emit(event, data);
      logger.info(`Broadcast to user ${userId}: ${event}`);
    }
  }

  broadcastToAll(event, data) {
    if (this.io) {
      this.io.emit(event, data);
      logger.info(`Broadcast to all: ${event}`);
    }
  }

  broadcastToRoom(room, event, data) {
    if (this.io) {
      this.io.to(room).emit(event, data);
      logger.info(`Broadcast to room ${room}: ${event}`);
    }
  }
}

module.exports = new WebSocketService();