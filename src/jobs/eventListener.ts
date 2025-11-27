import { Queue, Worker } from 'bullmq';
import redis from '../config/redis';
import web3Service from '../services/web3.service';
import portfolioService from '../services/portfolio.service';
import authService from '../services/auth.service';
import { ethers } from 'ethers';

let eventQueue: Queue | null = null;

// Try to initialize queue with Redis, fallback to direct processing
try {
  eventQueue = new Queue('vault-events', { connection: redis });
} catch (error) {
  console.warn('⚠️  BullMQ queue not available, using direct event processing');
}

async function processDepositEvent(data: {
  user: string;
  token: string;
  amount: string;
  vaultShares: string;
  txHash: string;
  blockNumber: number;
}): Promise<void> {
  const { user, token, amount, vaultShares, txHash, blockNumber } = data;

  console.log(`Processing deposit event for tx: ${txHash}`);

  try {
    // Find user by wallet address
    const userRecord = await authService.getUserByWallet(user);

    if (!userRecord) {
      console.warn(`User not found for wallet: ${user}`);
      return;
    }

    // Check if deposit already exists
    const existingDeposit = await portfolioService.getDepositByTxHash(txHash);

    if (existingDeposit) {
      // Update confirmation status
      await portfolioService.confirmDeposit(txHash);
      console.log(`✓ Deposit confirmed: ${txHash}`);
    } else {
      // Record new deposit
      await portfolioService.recordDeposit(
        userRecord.id,
        token,
        amount,
        vaultShares,
        txHash,
        blockNumber
      );

      // Immediately confirm since we're listening to events
      await portfolioService.confirmDeposit(txHash);
      console.log(`✓ New deposit recorded and confirmed: ${txHash}`);
    }
  } catch (error) {
    console.error(`Error processing deposit event: ${txHash}`, error);
  }
}

export const startEventListener = (): void => {
  const vaultContract = web3Service.getVaultContract();
  const provider = web3Service.getProvider();

  console.log('🎧 Starting event listener for Deposit events...');

  // Listen for Deposit events
  vaultContract.on(
    'Deposit',
    async (
      user: string,
      token: string,
      amount: bigint,
      vaultShares: bigint,
      event: ethers.Log
    ) => {
      console.log('📥 Deposit event detected:', {
        user,
        token,
        amount: amount.toString(),
        vaultShares: vaultShares.toString(),
        txHash: event.transactionHash,
      });

      const eventData = {
        user,
        token,
        amount: amount.toString(),
        vaultShares: vaultShares.toString(),
        txHash: event.transactionHash,
        blockNumber: event.blockNumber,
      };

      // Try to add to queue if available, otherwise process directly
      if (eventQueue) {
        try {
          await eventQueue.add('process-deposit', eventData);
        } catch (error) {
          // If queue fails, process directly
          console.warn('Queue unavailable, processing event directly');
          await processDepositEvent(eventData);
        }
      } else {
        // Process directly without queue
        await processDepositEvent(eventData);
      }
    }
  );

  // Handle provider errors
  provider.on('error', (error: Error) => {
    console.error('Provider error:', error);
  });
};

// Worker to process deposit events (only if Redis is available)
export const startEventWorker = (): Worker | null => {
  if (!eventQueue) {
    console.log('ℹ️  Event worker not started - processing events directly without queue');
    return null;
  }

  try {
    const worker = new Worker(
      'vault-events',
      async job => {
        await processDepositEvent(job.data);
      },
      { connection: redis }
    );

    worker.on('completed', job => {
      console.log(`✓ Job ${job.id} completed`);
    });

    worker.on('failed', (job, err) => {
      console.error(`✗ Job ${job?.id} failed:`, err);
    });

    console.log('✓ Event worker started with BullMQ');
    return worker;
  } catch (error) {
    console.warn('⚠️  Event worker failed to start, using direct processing');
    return null;
  }
};

export { eventQueue };
