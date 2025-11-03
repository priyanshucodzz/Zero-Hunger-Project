import express from 'express';
import { updateMe, getUser } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.patch('/me', protect, updateMe);
router.get('/:id', getUser);

export default router;
