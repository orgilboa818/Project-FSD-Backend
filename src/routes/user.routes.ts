import { Router } from 'express';
import { getUser, updateUser } from '../controllers/user.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.get('/me', authMiddleware, getUser);
router.put('/me', authMiddleware, updateUser);

export default router;
