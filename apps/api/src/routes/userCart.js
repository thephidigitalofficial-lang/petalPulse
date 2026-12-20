const express = require('express');
const router = express.Router({ mergeParams: true });
const { getCart, addItem, updateItem, removeItem, clearCart } = require('../controllers/cartController');

router.get('/', getCart);
router.post('/items', addItem);
router.put('/items/:itemId', updateItem);
router.delete('/items/:itemId', removeItem);
router.delete('/', clearCart);

module.exports = router;
