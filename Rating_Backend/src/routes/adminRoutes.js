import express from 'express';
import { getDashboardStats, getUsers, createUser, getStores, createStore } from '../controllers/adminController.js';
import { verifyToken, isAdmin } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Apply middleware to all routes in this file
router.use(verifyToken, isAdmin);

router.get('/dashboard', getDashboardStats);
router.route('/users')
  .get(getUsers)
  .post(createUser);

router.route('/stores')
  .get(getStores)
  .post(createStore);

export default router;
