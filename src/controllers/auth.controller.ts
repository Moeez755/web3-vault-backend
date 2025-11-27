import { Request, Response, NextFunction } from 'express';
import authService from '../services/auth.service';
import { successResponse } from '../utils/response';
import { isValidEthereumAddress } from '../utils/crypto';
import { ValidationError } from '../utils/errors';

export class AuthController {
  async generateChallenge(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { walletAddress } = req.body;

      if (!isValidEthereumAddress(walletAddress)) {
        throw new ValidationError('Invalid Ethereum address');
      }

      const result = await authService.generateChallenge(walletAddress);

      successResponse(res, result);
    } catch (error) {
      next(error);
    }
  }

  async verifySignature(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { walletAddress, signature } = req.body;

      if (!isValidEthereumAddress(walletAddress)) {
        throw new ValidationError('Invalid Ethereum address');
      }

      if (!signature || typeof signature !== 'string') {
        throw new ValidationError('Invalid signature');
      }

      const result = await authService.verifySignature(walletAddress, signature);

      successResponse(res, result);
    } catch (error) {
      next(error);
    }
  }
}

export default new AuthController();
