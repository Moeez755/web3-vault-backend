import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import web3Service from '../services/web3.service';
import portfolioService from '../services/portfolio.service';
import { successResponse } from '../utils/response';
import { isValidEthereumAddress } from '../utils/crypto';
import { ValidationError } from '../utils/errors';

export class VaultController {
  async getAllowance(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tokenAddress } = req.query;

      if (!tokenAddress || typeof tokenAddress !== 'string') {
        throw new ValidationError('Token address is required');
      }

      if (!isValidEthereumAddress(tokenAddress)) {
        throw new ValidationError('Invalid token address');
      }

      const allowance = await web3Service.getAllowance(
        req.walletAddress!,
        tokenAddress
      );

      successResponse(res, { allowance });
    } catch (error) {
      next(error);
    }
  }

  async constructDeposit(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { amount, tokenAddress } = req.body;

      if (!amount || !tokenAddress) {
        throw new ValidationError('Amount and token address are required');
      }

      if (!isValidEthereumAddress(tokenAddress)) {
        throw new ValidationError('Invalid token address');
      }

      const transaction = await web3Service.constructDepositTransaction(
        req.walletAddress!,
        tokenAddress,
        amount
      );

      successResponse(res, { transaction });
    } catch (error) {
      next(error);
    }
  }

  async submitTransaction(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { signedTransaction } = req.body;

      if (!signedTransaction || typeof signedTransaction !== 'string') {
        throw new ValidationError('Signed transaction is required');
      }

      const result = await web3Service.submitTransaction(signedTransaction);

      successResponse(res, result);
    } catch (error) {
      next(error);
    }
  }

  async getBalance(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tokenAddress } = req.query;

      if (!tokenAddress || typeof tokenAddress !== 'string') {
        throw new ValidationError('Token address is required');
      }

      if (!isValidEthereumAddress(tokenAddress)) {
        throw new ValidationError('Invalid token address');
      }

      const balance = await web3Service.getVaultBalance(
        req.walletAddress!,
        tokenAddress
      );

      successResponse(res, { balance });
    } catch (error) {
      next(error);
    }
  }

  async getPortfolio(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const portfolio = await portfolioService.getUserPortfolio(req.userId!);

      successResponse(res, portfolio);
    } catch (error) {
      next(error);
    }
  }
}

export default new VaultController();
