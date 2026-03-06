const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  enableAutoOpen: {
    type: Boolean,
    default: false
  },
  enableAutoClose: {
    type: Boolean,
    default: false
  },
  riskLevel: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH'],
    default: 'MEDIUM'
  },
  maxDailyTrades: {
    type: Number,
    default: 10
  },
  maxLossPerDay: {
    type: Number,
    default: 100
  },
  takeProfit: {
    type: Number,
    default: 50
  },
  stopLoss: {
    type: Number,
    default: 30
  },
  tradingHours: {
    start: { type: String, default: '09:00' },
    end: { type: String, default: '17:00' }
  },
  allowedSymbols: [{
    type: String
  }],
  excludedSymbols: [{
    type: String
  }],
  riskPercentage: {
    type: Number,
    default: 2,
    min: 0.1,
    max: 10
  },
  maxSpread: {
    type: Number,
    default: 20
  },
  maxSlippage: {
    type: Number,
    default: 3
  },
  useTrailingStop: {
    type: Boolean,
    default: false
  },
  trailingStopDistance: {
    type: Number,
    default: 20
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

settingsSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Settings', settingsSchema);