export interface Config {
  port: number;
  nodeEnv: string;
  databaseUrl: string;
  redisHost: string;
  redisPort: number;
  jwtSecret: string;
  jwtExpiry: string;
  rpcUrl: string;
  chainId: number;
  mockVaultAddress: string;
  mockTokenAddress: string;
  nonceExpirySeconds: number;
  maxDepositAmount: string;
  gasLimitBuffer: number;
  maxSlippage: number;
}

const config: Config = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || '',
  redisHost: process.env.REDIS_HOST || 'localhost',
  redisPort: parseInt(process.env.REDIS_PORT || '6379', 10),
  jwtSecret: process.env.JWT_SECRET || 'change-this-secret',
  jwtExpiry: process.env.JWT_EXPIRY || '24h',
  rpcUrl: process.env.RPC_URL || '',
  chainId: parseInt(process.env.CHAIN_ID || '11155111', 10),
  mockVaultAddress: process.env.MOCK_VAULT_ADDRESS || '',
  mockTokenAddress: process.env.MOCK_TOKEN_ADDRESS || '',
  nonceExpirySeconds: parseInt(process.env.NONCE_EXPIRY_SECONDS || '300', 10),
  maxDepositAmount: process.env.MAX_DEPOSIT_AMOUNT || '1000000',
  gasLimitBuffer: parseFloat(process.env.GAS_LIMIT_BUFFER || '1.2'),
  maxSlippage: parseFloat(process.env.MAX_SLIPPAGE || '0.5'),
};

export default config;
