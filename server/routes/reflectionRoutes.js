const express = require('express');
const router = express.Router();
const reflectionController = require('../controllers/reflectionController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/', reflectionController.createReflection);
router.get('/', reflectionController.getReflections);
router.get('/quest/:questId', reflectionController.getReflectionsByQuest);

module.exports = router;