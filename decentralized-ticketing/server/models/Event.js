const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    banner: { type: String, required: true }, // We will store the Image URL here
    location: { type: String, required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    
    // Ticket Categories (e.g., VIP, Regular)
    tickets: [{
        category: { type: String, required: true },
        price: { type: Number, required: true },
        amount: { type: Number, required: true },
        sold: { type: Number, default: 0 }
    }],

    // Link to the Admin who created it
    organizer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);