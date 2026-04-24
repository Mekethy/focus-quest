const express = require('express');
const router = express.Router();
const taskHistoryController = require('../controllers/taskHistoryController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', taskHistoryController.getTaskHistory);
router.get('/quest/:questId', taskHistoryController.getTaskHistoryByQuest);

module.exports = router;