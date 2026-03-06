const Trade = require('../models/Trade');
const User = require('../models/User');
const mt5Service = require('../services/mt5Service');
const websocketService = require('../services/websocketService');
const logger = require('../utils/logger');

// @desc    Get trade activity
// @route   GET /api/trade/activity
// @access  Private
exports.getTradeActivity = async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;
    
    const trades = await Trade.find({ userId: req.user.id })
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(offset));

    const summary = await Trade.aggregate([
      { $match: { userId: req.user.id } },
      { $group: {
        _id: null,
        totalTrades: { $sum: 1 },
        totalProfit: { $sum: '$profit' },
        totalLoss: { $sum: { $cond: [{ $lt: ['$profit', 0] }, '$profit', 0] } },
        winCount: { $sum: { $cond: [{ $gt: ['$profit', 0] }, 1, 0] } },
        lossCount: { $sum: { $cond: [{ $lt: ['$profit', 0] }, 1, 0] } }
      }}
    ]);

    const stats = summary[0] || {
      totalTrades: 0,
      totalProfit: 0,
      totalLoss: 0,
      winCount: 0,
      lossCount: 0
    };

    res.json({
      success: true,
      trades,
      summary: {
        totalTrades: stats.totalTrades,
        totalProfit: stats.totalProfit,
        totalLoss: stats.totalLoss,
        winRate: stats.totalTrades > 0 
          ? (stats.winCount / stats.totalTrades * 100).toFixed(2)
          : 0,
        netProfit: stats.totalProfit + stats.totalLoss
      }
    });
  } catch (error) {
    logger.error('Get trade activity error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get open trades
// @route   GET /api/trade/open
// @access  Private
exports.getOpenTrades = async (req, res) => {
  try {
    const openTrades = await mt5Service.getOpenTrades(req.user.id);
    
    res.json({
      success: true,
      openTrades
    });
  } catch (error) {
    logger.error('Get open trades error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Close trade
// @route   POST /api/trade/close/:tradeId
// @access  Private
exports.closeTrade = async (req, res) => {
  try {
    const { tradeId } = req.params;
    
    const result = await mt5Service.closeTrade(req.user.id, tradeId);
    
    if (result.success) {
      // Update trade record
      await Trade.findOneAndUpdate(
        { tradeId, userId: req.user.id },
        { closedAt: Date.now(), closedPrice: result.closePrice }
      );

      // Notify via WebSocket
      websocketService.broadcastToUser(req.user.id, 'tradeClosed', {
        tradeId,
        closePrice: result.closePrice,
        timestamp: new Date()
      });

      res.json({
        success: true,
        message: 'Trade closed successfully',
        result
      });
    } else {
      res.status(500).json({ error: result.error });
    }
  } catch (error) {
    logger.error('Close trade error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Set auto open/close
// @route   POST /api/trade/auto
// @access  Private
exports.setAutoTrade = async (req, res) => {
  try {
    const { autoOpenEnabled, autoCloseEnabled } = req.body;
    
    const user = await User.findById(req.user.id);
    user.autoOpenEnabled = autoOpenEnabled;
    user.autoCloseEnabled = autoCloseEnabled;
    await user.save();

    // Update MT5 settings
    await mt5Service.setAutoTradeSettings(req.user.id, {
      autoOpenEnabled,
      autoCloseEnabled
    });

    // Notify via WebSocket
    websocketService.broadcastToUser(req.user.id, 'autoTradeSettingsChanged', {
      autoOpenEnabled,
      autoCloseEnabled,
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: 'Auto trade settings updated',
      settings: {
        autoOpenEnabled,
        autoCloseEnabled
      }
    });
  } catch (error) {
    logger.error('Set auto trade error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};