import express from 'express';
import { updatePassword, fetchStoresForNormalUser, submitRating } from '../controllers/userController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(verifyToken); 
router.put('/password', updatePassword);
router.get('/stores', fetchStoresForNormalUser);
router.post('/ratings', submitRating);

export default router;
