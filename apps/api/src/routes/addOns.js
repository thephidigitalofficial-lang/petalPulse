const express = require('express');
const { getAll, getActive, getOne, create, update, remove } = require('../controllers/addOnController');

const router = express.Router();

router.get('/', getAll);
router.get('/active', getActive);
router.get('/:id', getOne);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
