import { Router } from 'express';
import { createOrder, myOrders,cancelOrder } from '../controllers/order.controller.js';
import { authMiddleware } from '../middleware/auth.js';


const router = Router();


router.post('/create', authMiddleware, createOrder);
router.get('/my', authMiddleware, myOrders);
router.post("/:id/cancel", authMiddleware, cancelOrder);


export default router;