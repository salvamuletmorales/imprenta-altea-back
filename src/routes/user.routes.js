import { Router } from 'express';
import { getProfile, updateProfile,getUsers } from '../controllers/user.controller.js';
import { authMiddleware } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';


const router = Router();



router.get('/users', authMiddleware, requireRole('admin'), getUsers);
router.get('/profile', authMiddleware, getProfile);
router.put("/update", authMiddleware, updateProfile);


export default router;