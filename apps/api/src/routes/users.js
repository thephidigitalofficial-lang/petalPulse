const express = require('express');
const router = express.Router();

const { getAll, getOne, create, update, remove } = require('../controllers/userController');
const { signup, login, verifyOtp, forgotPassword, resetPassword, changePassword } = require('../controllers/authController');
const userCartRouter = require('./userCart');
const userOrdersRouter = require('./userOrders');
const userAddressRouter = require('./userAddress');

// Auth
router.post('/signup', signup);
router.post('/login', login);
router.post('/verify-otp', verifyOtp);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/change-password', changePassword);

// User-scoped sub-routes
router.use('/:userId/cart', userCartRouter);
router.use('/:userId/orders', userOrdersRouter);
router.use('/:userId/address', userAddressRouter);

// User CRUD (admin)
router.get('/', getAll);
router.post('/', create);
router.get('/:id', getOne);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
