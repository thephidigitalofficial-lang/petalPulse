const express = require('express');
const router = express.Router();
const { initiateOrder, verifyPayment, handleWebhook } = require('../controllers/bookingController');

// Webhook must use raw body — mounted separately in index.js
router.post('/initiate', initiateOrder);
router.post('/verify', verifyPayment);

module.exports = router;
