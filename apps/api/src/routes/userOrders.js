const express = require('express');
const router = express.Router({ mergeParams: true });
const { getUserOrders, getUserOrder, createOrder, updateOrder } = require('../controllers/userOrderController');

router.get('/', getUserOrders);
router.post('/', createOrder);
router.get('/:orderId', getUserOrder);
router.put('/:orderId', updateOrder);

module.exports = router;
