const express = require('express');
const { auth } = require('../middleware/auth');
const { register, login, getMe } = require('../controllers/authcontroller'); // ← import getMe
const router = express.Router();

router.get('/me', auth, getMe);      // ← now getMe is defined
router.post('/register', register);
router.post('/login', login);

module.exports = router;