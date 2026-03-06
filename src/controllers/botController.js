const Bot = require('../models/Bot');
const User = require('../models/User');
const mt5Service = require('../services/mt5Service');
const botService = require('../services/botService');
const websocketService = require('../services/websocketService');
const logger = require('../utils/logger');

// @desc    Get bot status
// @route   GET /api/bot/status
// @access  Private
exports.getBotStatus = async (req, res) => {
  try {
    let bot = await Bot.findOne({ userId: req.user.id });
    
    if (!bot) {
      // Create default bot if not exists
      bot = await Bot.create({
        userId: req.user.id,
        status: 'INACTIVE',
        strategyName: 'Default Strategy',
        isAutoTradingEnabled: false,
        isRunning: false
      });
    }

    res.json({
      success: true,
      bot: {
        status: bot.status,
        strategyName: bot.strategyName,
        isAutoTradingEnabled: bot.isAutoTradingEnabled,
        isRunning: bot.isRunning,
        lastStarted: bot.lastStarted,
        lastStopped: bot.lastStopped,
        totalTrades: bot.totalTrades,
        winRate: bot.winRate,
        profitLoss: bot.profitLoss
      }
    });
  } catch (error) {
    logger.error('Get bot status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Start bot
// @route   POST /api/bot/start
// @access  Private
exports.startBot = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user.isConnected) {
      return res.status(400).json({ error: 'MT5 not connected' });
    }

    const bot = await Bot.findOne({ userId: req.user.id });
    
    // Start bot via MT5 service
    const result = await botService.startBot(user, bot);
    
    if (result.success) {
      bot.status = 'ACTIVE';
      bot.isRunning = true;
      bot.lastStarted = Date.now();
      await bot.save();

      // Notify via WebSocket
      websocketService.broadcastToUser(req.user.id, 'botStarted', {
        status: 'ACTIVE',
        timestamp: new Date()
      });

      res.json({
        success: true,
        message: 'Bot started successfully',
        bot: {
          status: bot.status,
          isRunning: bot.isRunning,
          lastStarted: bot.lastStarted
        }
      });
    } else {
      res.status(500).json({ error: result.error });
    }
  } catch (error) {
    logger.error('Start bot error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Stop bot
// @route   POST /api/bot/stop
// @access  Private
exports.stopBot = async (req, res) => {
  try {
    const bot = await Bot.findOne({ userId: req.user.id });
    
    // Stop bot via MT5 service
    const result = await botService.stopBot(req.user.id);
    
    if (result.success) {
      bot.status = 'INACTIVE';
      bot.isRunning = false;
      bot.lastStopped = Date.now();
      await bot.save();

      // Notify via WebSocket
      websocketService.broadcastToUser(req.user.id, 'botStopped', {
        status: 'INACTIVE',
        timestamp: new Date()
      });

      res.json({
        success: true,
        message: 'Bot stopped successfully',
        bot: {
          status: bot.status,
          isRunning: bot.isRunning,
          lastStopped: bot.lastStopped
        }
      });
    } else {
      res.status(500).json({ error: result.error });
    }
  } catch (error) {
    logger.error('Stop bot error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Toggle auto trading
// @route   POST /api/bot/auto-trading
// @access  Private
exports.toggleAutoTrading = async (req, res) => {
  try {
    const { enabled } = req.body;
    
    const bot = await Bot.findOne({ userId: req.user.id });
    bot.isAutoTradingEnabled = enabled;
    await bot.save();

    // Update MT5 settings
    await mt5Service.setAutoTrading(req.user.id, enabled);

    // Notify via WebSocket
    websocketService.broadcastToUser(req.user.id, 'autoTradingChanged', {
      enabled,
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: `Auto trading ${enabled ? 'enabled' : 'disabled'}`,
      isAutoTradingEnabled: bot.isAutoTradingEnabled
    });
  } catch (error) {
    logger.error('Toggle auto trading error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Update bot strategy
// @route   PUT /api/bot/strategy
// @access  Private
exports.updateStrategy = async (req, res) => {
  try {
    const { strategyName, parameters } = req.body;
    
    const bot = await Bot.findOne({ userId: req.user.id });
    bot.strategyName = strategyName;
    bot.strategyParameters = parameters;
    await bot.save();

    // Update MT5 strategy
    await mt5Service.updateStrategy(req.user.id, strategyName, parameters);

    res.json({
      success: true,
      message: 'Strategy updated successfully',
      strategy: {
        name: bot.strategyName,
        parameters: bot.strategyParameters
      }
    });
  } catch (error) {
    logger.error('Update strategy error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};