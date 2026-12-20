const express = require('express');
const { getAll, getActive, create, update, remove } = require('../controllers/paymentConfigController');

const router = express.Router();

router.get('/', getAll);
router.get('/active', getActive);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
