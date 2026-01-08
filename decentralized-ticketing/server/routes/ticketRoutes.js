const express = require('express');
const { getMyTickets } = require('../controllers/ticketController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Protected route to get user's tickets
router.get('/my-tickets', protect, getMyTickets);

module.exports = router;
