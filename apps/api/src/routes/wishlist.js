const express = require('express');
const { getWishlist, toggleItem } = require('../controllers/wishlistController');

const router = express.Router();

router.get('/:userId', getWishlist);
router.post('/:userId/toggle', toggleItem);

module.exports = router;
