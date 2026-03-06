const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const auth = require('../middleware/auth');

router.get('/automation', auth, settingsController.getAutomationSettings);
router.post('/automation', auth, settingsController.saveAutomationSettings);
router.put('/risk', auth, settingsController.updateRiskLevel);
router.get('/preferences', auth, settingsController.getPreferences);
router.put('/preferences', auth, settingsController.updatePreferences);

module.exports = router;