import { Router } from 'express';
import {getAll,getById } from '../controllers/service.controller.js';
import { authMiddleware } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';


const router = Router();



router.get('/all', getAll);
router.get('/:id', authMiddleware, getById);



export default router;