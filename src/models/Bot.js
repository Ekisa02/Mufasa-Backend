const mongoose = require('mongoose');

const botSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'INACTIVE', 'ERROR'],
    default: 'INACTIVE'
  },
  strategyName: {
    type: String,
    default: 'Default Strategy'
  },
  strategyParameters: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {}
  },
  isAutoTradingEnabled: {
    type: Boolean,
    default: false
  },
  isRunning: {
    type: Boolean,
    default: false
  },
  lastStarted: Date,
  lastStopped: Date,
  totalTrades: {
    type: Number,
    default: 0
  },
  winCount: {
    type: Number,
    default: 0
  },
  lossCount: {
    type: Number,
    default: 0
  },
  profitLoss: {
    type: Number,
    default: 0
  },
  winRate: {
    type: Number,
    default: 0
  },
  errorMessage: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

botSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Bot', botSchema);