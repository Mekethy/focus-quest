const express = require('express');
const router = express.Router();
const adaptiveController = require('../controllers/adaptiveController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/recommend', adaptiveController.getRecommendedDifficulty);
router.get('/category/:category', adaptiveController.getCategoryPerformance);

module.exports = router;