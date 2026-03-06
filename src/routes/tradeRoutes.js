const express = require('express');
const router = express.Router();
const tradeController = require('../controllers/tradeController');
const auth = require('../middleware/auth');

router.get('/activity', auth, tradeController.getTradeActivity);
router.get('/open', auth, tradeController.getOpenTrades);
router.post('/close/:tradeId', auth, tradeController.closeTrade);
router.post('/auto', auth, tradeController.setAutoTrade);

module.exports = router;