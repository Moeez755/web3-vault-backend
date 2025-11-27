import prisma from '../config/database';
import jwt from 'jsonwebtoken';
import config from '../config';
import { generateNonce, createSignatureMessage } from '../utils/crypto';
import { AuthenticationError } from '../utils/errors';
import { verifyMessage } from 'ethers';

export class AuthService {
  async generateChallenge(walletAddress: string): Promise<{ message: string; nonce: string }> {
    const nonce = generateNonce();
    const expiresAt = new Date(Date.now() + config.nonceExpirySeconds * 1000);

    // Find or create user
    let user = await prisma.user.findUnique({
      where: { walletAddress: walletAddress.toLowerCase() },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          walletAddress: walletAddress.toLowerCase(),
          nonce,
          nonceExpiry: expiresAt,
        },
      });
    } else {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          nonce,
          nonceExpiry: expiresAt,
        },
      });
    }

    const message = createSignatureMessage(walletAddress, nonce);

    return { message, nonce };
  }

  async verifySignature(
    walletAddress: string,
    signature: string
  ): Promise<{ token: string; userId: string }> {
    const user = await prisma.user.findUnique({
      where: { walletAddress: walletAddress.toLowerCase() },
    });

    if (!user || !user.nonce || !user.nonceExpiry) {
      throw new AuthenticationError('No challenge found for this wallet');
    }

    if (new Date() > user.nonceExpiry) {
      throw new AuthenticationError('Challenge expired');
    }

    const message = createSignatureMessage(walletAddress, user.nonce);

    try {
      const recoveredAddress = verifyMessage(message, signature);

      if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
        throw new AuthenticationError('Signature verification failed');
      }
    } catch (error) {
      throw new AuthenticationError('Invalid signature');
    }

    // Clear nonce after successful verification
    await prisma.user.update({
      where: { id: user.id },
      data: {
        nonce: null,
        nonceExpiry: null,
      },
    });

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        walletAddress: user.walletAddress,
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiry } as jwt.SignOptions
    );

    // Store session
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await prisma.session.create({
      data: {
        userId: user.id,
        token,
        expiresAt,
      },
    });

    return { token, userId: user.id };
  }

  async getUserByWallet(walletAddress: string) {
    return prisma.user.findUnique({
      where: { walletAddress: walletAddress.toLowerCase() },
    });
  }
}

export default new AuthService();
