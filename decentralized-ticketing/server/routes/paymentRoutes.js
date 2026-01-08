const express = require('express');
const router = express.Router();
const { createPaymentHash, mintTicket, paymentNotify } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

// Make hash public so guests can pay without logging in (secret stays server-side)
router.post('/hash', createPaymentHash);
// Keep mint protected so only authenticated users can mint after a successful payment
router.post('/mint', protect, mintTicket);
// PayHere server callback (must be publicly accessible)
router.post('/notify', paymentNotify);

module.exports = router;