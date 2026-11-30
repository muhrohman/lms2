import { Router } from 'express';
import { registerParticipant, loginParticipant, loginAdmin } from '../controllers/auth.controller';

const router = Router();

router.post('/register', registerParticipant as any);
router.post('/login', loginParticipant as any);
router.post('/admin/login', loginAdmin as any);

export default router;
