import { Router } from 'express';
import authController from '../controllers/auth.controller';
import { validateBody } from '../middleware/validation';

const router = Router();

/**
 * POST /auth/challenge
 * Generate a signature challenge for wallet authentication
 */
router.post('/challenge', validateBody(['walletAddress']), authController.generateChallenge);

/**
 * POST /auth/verify
 * Verify wallet signature and create authenticated session
 */
router.post(
  '/verify',
  validateBody(['walletAddress', 'signature']),
  authController.verifySignature
);

export default router;
