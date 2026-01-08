const Event = require('../models/Event');

// @desc    Create a new event (Admin only)
// @route   POST /api/events
const createEvent = async (req, res) => {
    const { title, description, banner, location, date, time, tickets } = req.body;

    if (!tickets || tickets.length === 0) {
        return res.status(400).json({ message: 'Please add at least one ticket category' });
    }

    try {
        const event = new Event({
            title,
            description,
            banner,
            location,
            date,
            time,
            tickets,
            organizer: req.user._id // Gets ID from the middleware
        });

        const createdEvent = await event.save();
        res.status(201).json(createdEvent);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all events (Public)
// @route   GET /api/events
const getEvents = async (req, res) => {
    try {
        const events = await Event.find({});
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single event by ID (Public)
// @route   GET /api/events/:id
const getEventById = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (event) {
            res.json(event);
        } else {
            res.status(404).json({ message: 'Event not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createEvent, getEvents, getEventById };