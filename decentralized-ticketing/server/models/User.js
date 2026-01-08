const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    walletAddress: {
        type: String, // We will store their MetaMask address here later
        default: ''
    }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);