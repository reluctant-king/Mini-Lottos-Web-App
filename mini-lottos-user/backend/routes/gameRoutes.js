const express = require('express');
const router = express.Router();
const { getGames, playGame, getHistory } = require('../controllers/gameController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/', getGames);
router.post('/play', authMiddleware, playGame);
router.get('/history', authMiddleware, getHistory);

module.exports = router;
