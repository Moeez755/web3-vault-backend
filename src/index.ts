import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import config from './config';
import { startEventListener, startEventWorker } from './jobs/eventListener';
import prisma from './config/database';

const PORT = config.port;

async function startServer(): Promise<void> {
  try {
    // Test database connection
    await prisma.$connect();
    console.log('✓ Database connected');

    // Start event listener and worker only if RPC and contracts are configured
    if (config.rpcUrl && config.mockVaultAddress && config.mockVaultAddress !== '0x0000000000000000000000000000000000000000') {
      try {
        startEventListener();
        startEventWorker();
        console.log('✓ Event listener and worker started');
      } catch (error) {
        console.warn('⚠ Event listener not started:', error instanceof Error ? error.message : 'Unknown error');
      }
    } else {
      console.warn('⚠ Event listener not started: RPC_URL or MOCK_VAULT_ADDRESS not configured');
    }

    // Start server
    app.listen(PORT, () => {
      console.log(`\n🚀 Server running on port ${PORT}`);
      console.log(`📍 API endpoint: http://localhost:${PORT}/api`);
      console.log(`🏥 Health check: http://localhost:${PORT}/api/health\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n⏹ Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n⏹ Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
});

startServer();
