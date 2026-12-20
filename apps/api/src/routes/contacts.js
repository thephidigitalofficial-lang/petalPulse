const express = require('express');
const router = express.Router();
const { create, getAll, updateStatus, remove } = require('../controllers/contactController');

router.post('/', create);
router.get('/', getAll);
router.patch('/:id/status', updateStatus);
router.delete('/:id', remove);

module.exports = router;
