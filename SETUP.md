# Setup Guide - Web3 Vault Backend

This guide walks you through setting up the Web3 Vault backend from scratch.

## Prerequisites Checklist

- [ ] Node.js 18+ installed
- [ ] PostgreSQL installed and running
- [ ] Redis installed (optional for development)
- [ ] Metamask or another Web3 wallet
- [ ] Sepolia testnet ETH (get from faucet)
- [ ] Infura or Alchemy account for RPC access

## Step-by-Step Setup

### 1. Install Dependencies

All dependencies are already installed. If you need to reinstall:

```bash
npm install
```

### 2. Configure Environment

Create `.env` file from the example:

```bash
# On Windows PowerShell
Copy-Item .env.example .env

# On Unix/Mac
cp .env.example .env
```

Edit `.env` with your values:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database - Update with your PostgreSQL credentials
DATABASE_URL="postgresql://username:password@localhost:5432/web3vault?schema=public"

# Redis - Optional for development, required for production
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT Secret - Change this to a secure random string
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRY=24h

# Ethereum Network - Get from https://infura.io or https://alchemy.com
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
CHAIN_ID=11155111

# Smart Contract Addresses - Will be filled after deployment
MOCK_VAULT_ADDRESS=0x0000000000000000000000000000000000000000
MOCK_TOKEN_ADDRESS=0x0000000000000000000000000000000000000000

# Security Configuration
NONCE_EXPIRY_SECONDS=300
MAX_DEPOSIT_AMOUNT=1000000
GAS_LIMIT_BUFFER=1.2
MAX_SLIPPAGE=0.5
```

### 3. Setup PostgreSQL Database

#### Option A: Local PostgreSQL

1. Create a new database:
```sql
CREATE DATABASE web3vault;
```

2. Update `DATABASE_URL` in `.env`:
```
DATABASE_URL="postgresql://your_username:your_password@localhost:5432/web3vault?schema=public"
```

#### Option B: Cloud PostgreSQL (Recommended for testing)

Use a free tier from:
- [Neon](https://neon.tech) - Free tier available
- [Supabase](https://supabase.com) - Free tier available
- [ElephantSQL](https://www.elephantsql.com) - Free tier available

Get your connection string and update `DATABASE_URL` in `.env`.

### 4. Setup Redis (Optional for Development)

#### Option A: Skip Redis for Development

The app will work without Redis, but event listening won't function.

#### Option B: Local Redis

Install Redis:
- **Windows**: Use [Memurai](https://www.memurai.com/get-memurai) or WSL
- **Mac**: `brew install redis && brew services start redis`
- **Linux**: `sudo apt-get install redis-server && sudo systemctl start redis`

#### Option C: Cloud Redis

Use a free tier from:
- [Upstash](https://upstash.com) - Free tier available
- [Redis Cloud](https://redis.com/cloud) - Free tier available

Update `REDIS_HOST` and `REDIS_PORT` in `.env`.

### 5. Initialize Database

Generate Prisma client and run migrations:

```bash
npm run prisma:generate
npm run prisma:migrate
```

You'll be prompted to name your migration (e.g., "init").

### 6. Get Ethereum RPC Access

#### Option A: Infura

1. Go to [infura.io](https://infura.io)
2. Sign up for free account
3. Create a new project
4. Copy the Sepolia endpoint URL
5. Update `RPC_URL` in `.env`:
   ```
   RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
   ```

#### Option B: Alchemy

1. Go to [alchemy.com](https://alchemy.com)
2. Sign up for free account
3. Create a new app (choose Sepolia network)
4. Copy the HTTPS endpoint
5. Update `RPC_URL` in `.env`

### 7. Deploy Smart Contracts

#### Get Testnet ETH

Get Sepolia ETH from faucets:
- [Alchemy Sepolia Faucet](https://sepoliafaucet.com)
- [Infura Sepolia Faucet](https://www.infura.io/faucet/sepolia)
- [Google Cloud Sepolia Faucet](https://cloud.google.com/application/web3/faucet/ethereum/sepolia)

#### Deploy MockVault Contract

1. Use [Remix IDE](https://remix.ethereum.org):
   - Copy `contracts/MockVault.sol`
   - Compile with Solidity 0.8.x
   - Deploy to Sepolia network using Injected Provider (MetaMask)
   - Copy the deployed contract address

2. Update `.env`:
   ```
   MOCK_VAULT_ADDRESS=0xYourDeployedContractAddress
   ```

#### Get Test Token Address

Use an existing testnet ERC-20 token or deploy your own:

**Option A: Use existing testnet token**
- Sepolia USDC: Check [Sepolia Etherscan](https://sepolia.etherscan.io)
- Or deploy a simple ERC-20 token

**Option B: Deploy MockERC20**

Create a simple ERC-20 token in Remix:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockToken is ERC20 {
    constructor() ERC20("Mock Token", "MOCK") {
        _mint(msg.sender, 1000000 * 10**18);
    }
}
```

Deploy and copy the address to `.env`:
```
MOCK_TOKEN_ADDRESS=0xYourTokenAddress
```

### 8. Start Development Server

```bash
npm run dev
```

You should see:
```
✓ Database connected
✓ Event listener and worker started
✓ Redis connected
🚀 Server running on port 3000
📍 API endpoint: http://localhost:3000/api
🏥 Health check: http://localhost:3000/api/health
```

### 9. Test the API

#### Test Health Check

```bash
curl http://localhost:3000/api/health
```

#### Test Authentication Flow

1. **Request Challenge**:
```bash
curl -X POST http://localhost:3000/api/auth/challenge \
  -H "Content-Type: application/json" \
  -d '{"walletAddress": "0xYourWalletAddress"}'
```

2. **Sign the message** with MetaMask or web3 wallet

3. **Verify Signature**:
```bash
curl -X POST http://localhost:3000/api/auth/verify \
  -H "Content-Type: application/json" \
  -d '{
    "walletAddress": "0xYourWalletAddress",
    "signature": "0xYourSignature"
  }'
```

4. **Use the JWT token** for authenticated requests:
```bash
curl http://localhost:3000/api/vault/portfolio \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Troubleshooting

### Database Connection Error

**Error**: `Can't reach database server`

**Solution**:
- Verify PostgreSQL is running
- Check `DATABASE_URL` is correct
- Test connection: `psql $DATABASE_URL`

### Redis Connection Error

**Warning**: `Redis connection error`

**Solution**:
- Verify Redis is running: `redis-cli ping` (should return PONG)
- Check `REDIS_HOST` and `REDIS_PORT` in `.env`
- For development, you can skip Redis (event listener won't work)

### RPC Connection Error

**Error**: `Provider error`

**Solution**:
- Verify `RPC_URL` is correct
- Check your Infura/Alchemy project is active
- Ensure you're using Sepolia network endpoint

### Contract Not Found

**Error**: `contract runner does not support calling`

**Solution**:
- Verify `MOCK_VAULT_ADDRESS` is the deployed contract
- Check you're using the correct network (Sepolia)
- Confirm contract is deployed: Check on [Sepolia Etherscan](https://sepolia.etherscan.io)

### TypeScript Errors

**Solution**:
```bash
npm run build
```

Check for errors and ensure all dependencies are installed.

## Development Workflow

1. **Start development server**: `npm run dev`
2. **Make code changes** - Nodemon will auto-reload
3. **View logs** in the terminal
4. **Test API endpoints** with curl, Postman, or Insomnia
5. **Check database**: `npm run prisma:studio`

## Production Deployment

Before deploying to production:

1. Set `NODE_ENV=production`
2. Use strong `JWT_SECRET`
3. Setup production database
4. Setup production Redis
5. Configure reverse proxy (nginx)
6. Enable HTTPS
7. Setup monitoring and logging
8. Run: `npm run build && npm start`

## Additional Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [ethers.js Documentation](https://docs.ethers.org)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [Sepolia Faucets](https://www.alchemy.com/faucets/ethereum-sepolia)

## Need Help?

Check the main [README.md](./README.md) for:
- Complete API documentation
- Architecture overview
- Security features
- Testing flow
