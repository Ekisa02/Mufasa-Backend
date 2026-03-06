const Settings = require('../models/Settings');
const User = require('../models/User');
const mt5Service = require('../services/mt5Service');
const logger = require('../utils/logger');

// @desc    Get automation settings
// @route   GET /api/settings/automation
// @access  Private
exports.getAutomationSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne({ userId: req.user.id });
    
    if (!settings) {
      // Create default settings
      settings = await Settings.create({
        userId: req.user.id,
        enableAutoOpen: false,
        enableAutoClose: false,
        riskLevel: 'MEDIUM',
        maxDailyTrades: 10,
        maxLossPerDay: 100,
        takeProfit: 50,
        stopLoss: 30,
        tradingHours: {
          start: '09:00',
          end: '17:00'
        },
        allowedSymbols: ['EURUSD', 'GBPUSD', 'USDJPY']
      });
    }

    res.json({
      success: true,
      settings
    });
  } catch (error) {
    logger.error('Get automation settings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Save automation settings
// @route   POST /api/settings/automation
// @access  Private
exports.saveAutomationSettings = async (req, res) => {
  try {
    const {
      enableAutoOpen,
      enableAutoClose,
      riskLevel,
      maxDailyTrades,
      maxLossPerDay,
      takeProfit,
      stopLoss,
      tradingHours,
      allowedSymbols
    } = req.body;

    const settings = await Settings.findOneAndUpdate(
      { userId: req.user.id },
      {
        enableAutoOpen,
        enableAutoClose,
        riskLevel,
        maxDailyTrades,
        maxLossPerDay,
        takeProfit,
        stopLoss,
        tradingHours,
        allowedSymbols,
        updatedAt: Date.now()
      },
      { new: true, upsert: true }
    );

    // Update MT5 settings
    await mt5Service.updateAutomationSettings(req.user.id, settings);

    // Update user settings reference
    await User.findByIdAndUpdate(req.user.id, {
      automationSettings: settings._id
    });

    res.json({
      success: true,
      message: 'Settings saved successfully',
      settings
    });
  } catch (error) {
    logger.error('Save automation settings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Update risk level
// @route   PUT /api/settings/risk
// @access  Private
exports.updateRiskLevel = async (req, res) => {
  try {
    const { riskLevel } = req.body;
    
    const settings = await Settings.findOneAndUpdate(
      { userId: req.user.id },
      { riskLevel },
      { new: true }
    );

    // Update MT5 risk settings
    await mt5Service.updateRiskLevel(req.user.id, riskLevel);

    res.json({
      success: true,
      message: 'Risk level updated',
      riskLevel: settings.riskLevel
    });
  } catch (error) {
    logger.error('Update risk level error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get user preferences
// @route   GET /api/settings/preferences
// @access  Private
exports.getPreferences = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('preferences notifications');
    
    res.json({
      success: true,
      preferences: user.preferences || {},
      notifications: user.notifications || {}
    });
  } catch (error) {
    logger.error('Get preferences error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Update preferences
// @route   PUT /api/settings/preferences
// @access  Private
exports.updatePreferences = async (req, res) => {
  try {
    const { preferences, notifications } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { preferences, notifications },
      { new: true }
    ).select('preferences notifications');

    res.json({
      success: true,
      message: 'Preferences updated',
      preferences: user.preferences,
      notifications: user.notifications
    });
  } catch (error) {
    logger.error('Update preferences error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};