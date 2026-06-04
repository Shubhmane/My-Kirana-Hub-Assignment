const express = require('express');
const router = express.Router();
const { getStores, submitRating, updateRating } = require('../controllers/storeController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateRating } = require('../middleware/validation');

router.use(authenticate, authorize('user'));

router.get('/', getStores);
router.post('/:storeId/ratings', validateRating, submitRating);
router.patch('/:storeId/ratings', validateRating, updateRating);

module.exports = router;
