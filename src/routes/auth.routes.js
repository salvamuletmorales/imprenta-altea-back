import { Router } from 'express';
import { login, register, me,logout } from '../controllers/auth.controller.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();


router.post('/login', login);
router.post('/register', register);
router.get('/me', me);
router.post('/logout', logout);



export default router;