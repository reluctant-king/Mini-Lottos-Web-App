const express = require('express');
const router = express.Router();
const { getTickets, getTicket, purchaseTicket } = require('../controllers/ticketController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, getTickets);
router.post('/purchase', authMiddleware, purchaseTicket);
router.get('/:id', authMiddleware, getTicket);

module.exports = router;
