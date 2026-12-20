const express = require('express');
const { getCart, addItem, updateItem, removeItem, clearCart, addItemAddOn, updateItemAddOn, removeItemAddOn } = require('../controllers/cartController');

const router = express.Router();

router.get('/:userId', getCart);
router.post('/:userId/items', addItem);
router.put('/:userId/items/:itemId', updateItem);
router.delete('/:userId/items/:itemId', removeItem);
router.delete('/:userId', clearCart);
router.post('/:userId/items/:itemId/addons', addItemAddOn);
router.put('/:userId/items/:itemId/addons/:addOnItemId', updateItemAddOn);
router.delete('/:userId/items/:itemId/addons/:addOnItemId', removeItemAddOn);

module.exports = router;
