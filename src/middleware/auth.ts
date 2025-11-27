import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import config from '../config';
import { AuthenticationError } from '../utils/errors';
import { errorResponse } from '../utils/response';

export interface AuthRequest extends Request {
  userId?: string;
  walletAddress?: string;
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError('No token provided');
    }

    const token = authHeader.substring(7);

    const decoded = jwt.verify(token, config.jwtSecret) as {
      userId: string;
      walletAddress: string;
    };

    req.userId = decoded.userId;
    req.walletAddress = decoded.walletAddress;

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      errorResponse(res, 'Invalid token', 401);
    } else if (error instanceof AuthenticationError) {
      errorResponse(res, error.message, error.statusCode);
    } else {
      errorResponse(res, 'Authentication failed', 401);
    }
  }
};
