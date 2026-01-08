const express = require('express');
const router = express.Router();
const { createEvent, getEvents, getEventById } = require('../controllers/eventController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public Route: Anyone can see events
router.get('/', getEvents);
router.get('/:id', getEventById);

// Protected Route: Only Admins can create
router.post('/', protect, admin, createEvent);

module.exports = router;