const express = require('express');
const router = express.Router({ mergeParams: true });
const { getAddresses, addAddress, updateAddress, deleteAddress } = require('../controllers/addressController');

router.get('/', getAddresses);
router.post('/', addAddress);
router.put('/:addressId', updateAddress);
router.delete('/:addressId', deleteAddress);

module.exports = router;
