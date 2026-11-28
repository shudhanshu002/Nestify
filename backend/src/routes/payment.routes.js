import express from 'express';
import { 
  getPaymentConfig, 
  createPaymentOrder, 
  verifyPayment 
} from '../controllers/payment.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/config', protect, getPaymentConfig);
router.post('/create-order', protect, createPaymentOrder);
router.post('/verify', protect, verifyPayment);

export default router;
