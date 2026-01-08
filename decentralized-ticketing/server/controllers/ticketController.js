const Ticket = require('../models/Ticket');

// @desc    Get user's tickets
// @route   GET /api/tickets/my-tickets
const getMyTickets = async (req, res) => {
    try {
        const userId = req.user._id;
        
        const tickets = await Ticket.find({ user: userId })
            .populate('event', 'title date time location banner')
            .populate('user', 'name email')
            .sort({ createdAt: -1 });

        res.json(tickets);
    } catch (error) {
        console.error("Error fetching tickets:", error);
        res.status(500).json({ message: "Failed to fetch tickets", error: error.message });
    }
};

module.exports = { getMyTickets };
