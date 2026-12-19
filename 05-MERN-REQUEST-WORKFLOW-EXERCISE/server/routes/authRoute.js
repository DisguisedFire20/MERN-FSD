const express = require('express');
const controller = require('../controller/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();
router.post('/register', controller.register);
router.post('/login', controller.login);
router.post('/logout', protect, controller.logout);
router.get('/me', protect, controller.me);

module.exports = router;
