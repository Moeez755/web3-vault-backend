import { Router } from 'express';
import vaultController from '../controllers/vault.controller';
import { authenticate } from '../middleware/auth';
import { validateBody } from '../middleware/validation';

const router = Router();

// All vault routes require authentication
router.use(authenticate);

/**
 * GET /vault/allowance
 * Check ERC-20 token allowance for the vault contract
 */
router.get('/allowance', vaultController.getAllowance);

/**
 * POST /vault/deposit
 * Construct an unsigned deposit transaction
 */
router.post('/deposit', validateBody(['amount', 'tokenAddress']), vaultController.constructDeposit);

/**
 * POST /vault/submit
 * Submit a signed transaction to the network
 */
router.post('/submit', validateBody(['signedTransaction']), vaultController.submitTransaction);

/**
 * GET /vault/balance
 * Get user's vault balance for a specific token
 */
router.get('/balance', vaultController.getBalance);

/**
 * GET /vault/portfolio
 * Get user's complete portfolio including all deposits
 */
router.get('/portfolio', vaultController.getPortfolio);

export default router;
