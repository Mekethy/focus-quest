const express = require('express');
const router = express.Router();
const streakController = require('../controllers/streakController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', streakController.getStreak);

module.exports = router;