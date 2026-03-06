const express = require('express');
const router = express.Router();
const botController = require('../controllers/botController');
const auth = require('../middleware/auth');

router.get('/status', auth, botController.getBotStatus);
router.post('/start', auth, botController.startBot);
router.post('/stop', auth, botController.stopBot);
router.post('/auto-trading', auth, botController.toggleAutoTrading);
router.put('/strategy', auth, botController.updateStrategy);

module.exports = router;