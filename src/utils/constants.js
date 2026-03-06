module.exports = {
  // Connection status
  CONNECTION_STATUS: {
    CONNECTED: 'CONNECTED',
    DISCONNECTED: 'DISCONNECTED',
    CONNECTING: 'CONNECTING',
    ERROR: 'ERROR'
  },

  // Bot status
  BOT_STATUS: {
    ACTIVE: 'ACTIVE',
    INACTIVE: 'INACTIVE',
    ERROR: 'ERROR'
  },

  // Trade types
  TRADE_TYPE: {
    BUY: 'BUY',
    SELL: 'SELL'
  },

  // Trade status
  TRADE_STATUS: {
    OPEN: 'OPEN',
    CLOSED: 'CLOSED',
    PENDING: 'PENDING'
  },

  // Risk levels
  RISK_LEVEL: {
    LOW: 'LOW',
    MEDIUM: 'MEDIUM',
    HIGH: 'HIGH'
  },

  // Feedback types
  FEEDBACK_TYPE: {
    SUCCESS: 'SUCCESS',
    ERROR: 'ERROR',
    WARNING: 'WARNING',
    INFO: 'INFO'
  },

  // WebSocket events
  WS_EVENTS: {
    CONNECTION_CHANGED: 'connectionChanged',
    BOT_STARTED: 'botStarted',
    BOT_STOPPED: 'botStopped',
    AUTO_TRADING_CHANGED: 'autoTradingChanged',
    TRADE_OPENED: 'tradeOpened',
    TRADE_CLOSED: 'tradeClosed',
    SETTINGS_UPDATED: 'settingsUpdated',
    PRICE_UPDATE: 'priceUpdate'
  }
};