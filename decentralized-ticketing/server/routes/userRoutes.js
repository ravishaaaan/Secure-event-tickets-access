const express = require('express');
const router = express.Router(); // Small fix: standard express Router
// Note: If the line above errors, use: const router = express.Router();

const { registerUser, loginUser } = require('../controllers/userController');

router.post('/register', registerUser);
router.post('/login', loginUser);

module.exports = router;