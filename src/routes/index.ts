import { Router } from 'express';
import authRoutes from './auth.routes';
import vaultRoutes from './vault.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/vault', vaultRoutes);

// Health check endpoint
router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
