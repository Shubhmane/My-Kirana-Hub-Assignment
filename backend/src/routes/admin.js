const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getUsers,
  getUserById,
  createUser,
  getStores,
  createStore,
} = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateRegister, validateStore } = require('../middleware/validation');

router.use(authenticate, authorize('admin'));

router.get('/dashboard', getDashboardStats);

router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.post('/users', validateRegister, createUser);

router.get('/stores', getStores);
router.post('/stores', validateStore, createStore);

module.exports = router;
