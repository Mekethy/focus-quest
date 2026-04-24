const express = require('express');
const router = express.Router();
const questController = require('../controllers/questController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware); // Protect all quest routes

router.post('/', questController.createQuest);
router.get('/', questController.getQuests);
router.get('/:id', questController.getQuestById);
router.patch('/:id/status', questController.updateQuestStatus);
router.delete('/:id', questController.deleteQuest);

module.exports = router;