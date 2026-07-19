import express from 'express';
import { getStoreStats } from '../controllers/storeController.js';
import { verifyToken, isStoreOwner } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(verifyToken, isStoreOwner);

router.get('/stats', getStoreStats);

export default router;
