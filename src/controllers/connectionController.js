const User = require('../models/User');
const mt5Service = require('../services/mt5Service');
const websocketService = require('../services/websocketService');
const logger = require('../utils/logger');

// @desc    Connect to MT5
// @route   POST /api/connection/connect
// @access  Private
exports.connect = async (req, res) => {
  try {
    const { login, password, server } = req.body;
    
    const user = await User.findById(req.user.id);
    
    // Update credentials if provided
    if (login) user.mt5Login = login;
    if (password) user.mt5Password = password;
    if (server) user.server = server;
    
    // Attempt MT5 connection
    const connection = await mt5Service.connect({
      login: user.mt5Login,
      password: user.mt5Password,
      server: user.server,
      userId: user._id
    });

    if (connection.success) {
      user.isConnected = true;
      user.connectionStatus = 'CONNECTED';
      user.lastConnected = Date.now();
      user.connectionDetails = connection.details;
      await user.save();

      // Notify via WebSocket
      websocketService.broadcastToUser(user._id, 'connectionChanged', {
        status: 'CONNECTED',
        details: connection.details,
        timestamp: new Date()
      });

      res.json({
        success: true,
        message: 'Connected to MT5 successfully',
        connection: {
          isConnected: user.isConnected,
          serverName: connection.details.server,
          accountNumber: connection.details.account,
          connectionStatus: 'CONNECTED'
        }
      });
    } else {
      user.connectionStatus = 'ERROR';
      await user.save();

      res.status(500).json({
        success: false,
        error: connection.error || 'Connection failed'
      });
    }
  } catch (error) {
    logger.error('MT5 connection error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Disconnect from MT5
// @route   POST /api/connection/disconnect
// @access  Private
exports.disconnect = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Disconnect MT5
    await mt5Service.disconnect(user._id);
    
    user.isConnected = false;
    user.connectionStatus = 'DISCONNECTED';
    user.lastDisconnected = Date.now();
    await user.save();

    // Notify via WebSocket
    websocketService.broadcastToUser(user._id, 'connectionChanged', {
      status: 'DISCONNECTED',
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: 'Disconnected from MT5'
    });
  } catch (error) {
    logger.error('MT5 disconnect error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get connection status
// @route   GET /api/connection/status
// @access  Private
exports.getStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Get real-time status from MT5
    const status = await mt5Service.getConnectionStatus(user._id);

    res.json({
      success: true,
      connection: {
        isConnected: user.isConnected,
        serverName: user.connectionDetails?.server || user.server,
        accountNumber: user.connectionDetails?.account || user.mt5Login,
        connectionStatus: status.status || user.connectionStatus,
        lastHeartbeat: status.lastHeartbeat || user.lastConnected,
        ping: status.ping
      }
    });
  } catch (error) {
    logger.error('Get connection status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Test connection
// @route   POST /api/connection/test
// @access  Private
exports.testConnection = async (req, res) => {
  try {
    const { login, password, server } = req.body;
    
    // Test connection without saving
    const result = await mt5Service.testConnection({
      login,
      password,
      server
    });

    if (result.success) {
      res.json({
        success: true,
        message: 'Connection test successful',
        details: result.details
      });
    } else {
      res.status(400).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    logger.error('Test connection error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};