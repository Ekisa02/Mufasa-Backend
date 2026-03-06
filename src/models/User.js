const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    select: false
  },
  mt5Login: {
    type: String,
    required: true
  },
  mt5Password: {
    type: String,
    required: true,
    select: false
  },
  server: {
    type: String,
    default: 'FxPro-MTS'
  },
  isConnected: {
    type: Boolean,
    default: false
  },
  connectionStatus: {
    type: String,
    enum: ['CONNECTED', 'DISCONNECTED', 'CONNECTING', 'ERROR'],
    default: 'DISCONNECTED'
  },
  connectionDetails: {
    server: String,
    account: String,
    balance: Number,
    equity: Number,
    margin: Number,
    freeMargin: Number
  },
  autoOpenEnabled: {
    type: Boolean,
    default: false
  },
  autoCloseEnabled: {
    type: Boolean,
    default: false
  },
  lastLogin: Date,
  lastLogout: Date,
  lastConnected: Date,
  lastDisconnected: Date,
  preferences: {
    theme: { type: String, default: 'dark' },
    notifications: { type: Boolean, default: true },
    sound: { type: Boolean, default: true }
  },
  notifications: {
    email: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    sms: { type: Boolean, default: false }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);