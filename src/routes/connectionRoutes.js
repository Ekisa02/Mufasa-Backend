const express = require('express');
const router = express.Router();
const connectionController = require('../controllers/connectionController');
const auth = require('../middleware/auth');

router.post('/connect', auth, connectionController.connect);
router.post('/disconnect', auth, connectionController.disconnect);
router.get('/status', auth, connectionController.getStatus);
router.post('/test', auth, connectionController.testConnection);

module.exports = router;