const moment = require('moment');

module.exports = {
  formatDate: (date) => {
    return moment(date).format('YYYY-MM-DD HH:mm:ss');
  },

  calculateWinRate: (wins, total) => {
    if (total === 0) return 0;
    return ((wins / total) * 100).toFixed(2);
  },

  generateTradeId: () => {
    return 'TRADE_' + Math.random().toString(36).substr(2, 9).toUpperCase();
  },

  sanitizeUser: (user) => {
    const sanitized = user.toObject();
    delete sanitized.password;
    delete sanitized.mt5Password;
    delete sanitized.__v;
    return sanitized;
  },

  parseTradingHours: (hours) => {
    const [startHour, startMin] = hours.start.split(':').map(Number);
    const [endHour, endMin] = hours.end.split(':').map(Number);
    
    return {
      start: startHour * 60 + startMin,
      end: endHour * 60 + endMin
    };
  },

  isWithinTradingHours: (tradingHours) => {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const parsed = module.exports.parseTradingHours(tradingHours);
    
    return currentMinutes >= parsed.start && currentMinutes <= parsed.end;
  }
};