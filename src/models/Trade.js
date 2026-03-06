const mongoose = require('mongoose');

const tradeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tradeId: {
    type: String,
    required: true
  },
  symbol: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['BUY', 'SELL'],
    required: true
  },
  volume: {
    type: Number,
    required: true
  },
  openPrice: {
    type: Number,
    required: true
  },
  closePrice: Number,
  stopLoss: Number,
  takeProfit: Number,
  profit: Number,
  commission: Number,
  swap: Number,
  status: {
    type: String,
    enum: ['OPEN', 'CLOSED', 'PENDING'],
    default: 'OPEN'
  },
  openTime: {
    type: Date,
    required: true
  },
  closeTime: Date,
  reason: String,
  magic: Number,
  comment: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
tradeSchema.index({ userId: 1, status: 1 });
tradeSchema.index({ userId: 1, openTime: -1 });

module.exports = mongoose.model('Trade', tradeSchema);