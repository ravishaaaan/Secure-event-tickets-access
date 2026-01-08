const mongoose = require('mongoose');

const ticketSchema = mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    walletAddress: { type: String, required: true },
    tokenId: { type: String, required: true }, // The Blockchain ID
    txHash: { type: String, required: true },  // The Proof
    qrCode: { type: String }, // For checking in at the venue
}, { timestamps: true });

module.exports = mongoose.model('Ticket', ticketSchema);