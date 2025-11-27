# Web3 Vault & Portfolio Automation Backend

A secure Node.js/TypeScript backend for Web3 wallet authentication, smart contract interaction, and real-time blockchain event tracking.

## 🎯 Features

### Phase 1: Secure Wallet Authentication
- **Challenge-Response Authentication**: Generate time-limited nonces for wallet signature
- **Signature Verification**: Verify ECDSA signatures using ethers.js
- **Session Management**: JWT-based authentication with secure token generation
- **Database Mapping**: PostgreSQL with Prisma ORM for wallet-to-user relationships

### Phase 2: Smart Contract Interaction
- **ERC-20 Allowance Checking**: Query token allowances for vault contract
- **Transaction Construction**: Build unsigned deposit transactions with gas estimation
- **Transaction Broadcasting**: Submit signed transactions and monitor status
- **Safety Features**: Gas limit buffers, max deposit limits, slippage protection

### Phase 3: Real-Time Event Tracking
- **Blockchain Event Listener**: Monitor `Deposit` events from MockVault contract
- **Background Job Processing**: BullMQ workers for asynchronous event handling
- **Portfolio State Updates**: Automatically update user balances on confirmed deposits

## 📋 Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Redis server
- Ethereum testnet access (Sepolia)
- Infura/Alchemy RPC endpoint

## 🚀 Quick Start

### 1. Clone and Install

```bash
npm install
```

### 2. Environment Configuration

Copy `.env.example` to `.env` and configure:

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/web3vault"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRY=24h

# Ethereum Network (Sepolia)
RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
CHAIN_ID=11155111

# Smart Contracts
MOCK_VAULT_ADDRESS=0xYourDeployedVaultAddress
MOCK_TOKEN_ADDRESS=0xYourTestTokenAddress
```

### 3. Database Setup

```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# (Optional) Open Prisma Studio
npm run prisma:studio
```

### 4. Deploy Smart Contracts

1. Get Sepolia testnet ETH from a faucet
2. Deploy the `MockVault.sol` contract (provided in project docs)
3. Update `MOCK_VAULT_ADDRESS` in `.env`
4. Use testnet USDC/WETH or deploy a mock ERC-20 token
5. Update `MOCK_TOKEN_ADDRESS` in `.env`

### 5. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:3000`

## 📚 API Documentation

### Authentication Endpoints

#### POST `/api/auth/challenge`
Generate a signature challenge for wallet authentication.

**Request:**
```json
{
  "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Sign this message to authenticate...",
    "nonce": "abc123..."
  }
}
```

#### POST `/api/auth/verify`
Verify wallet signature and receive JWT token.

**Request:**
```json
{
  "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "signature": "0x..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "userId": "uuid"
  }
}
```

### Vault Endpoints (Authenticated)

All vault endpoints require `Authorization: Bearer <token>` header.

#### GET `/api/vault/allowance?tokenAddress=0x...`
Check ERC-20 token allowance for vault contract.

**Response:**
```json
{
  "success": true,
  "data": {
    "allowance": "1000000000000000000"
  }
}
```

#### POST `/api/vault/deposit`
Construct unsigned deposit transaction.

**Request:**
```json
{
  "amount": "100",
  "tokenAddress": "0x..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transaction": {
      "to": "0x...",
      "data": "0x...",
      "gasLimit": "150000",
      "maxFeePerGas": "20000000000"
    }
  }
}
```

#### POST `/api/vault/submit`
Submit signed transaction to network.

**Request:**
```json
{
  "signedTransaction": "0x..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "txHash": "0x...",
    "status": "pending"
  }
}
```

#### GET `/api/vault/balance?tokenAddress=0x...`
Get user's vault balance for specific token.

#### GET `/api/vault/portfolio`
Get complete portfolio with all deposits and balances.

### Health Check

#### GET `/api/health`
Server health check endpoint.

## 🏗️ Project Structure

```
src/
├── config/          # Configuration and constants
│   ├── index.ts     # Environment config
│   ├── abis.ts      # Smart contract ABIs
│   ├── database.ts  # Prisma client
│   └── redis.ts     # Redis connection
├── controllers/     # Request handlers
│   ├── auth.controller.ts
│   └── vault.controller.ts
├── middleware/      # Express middleware
│   ├── auth.ts      # JWT authentication
│   ├── errorHandler.ts
│   └── validation.ts
├── routes/          # API routes
│   ├── auth.routes.ts
│   ├── vault.routes.ts
│   └── index.ts
├── services/        # Business logic
│   ├── auth.service.ts
│   ├── web3.service.ts
│   └── portfolio.service.ts
├── jobs/            # Background jobs
│   └── eventListener.ts
├── utils/           # Utility functions
│   ├── crypto.ts
│   ├── errors.ts
│   └── response.ts
├── app.ts           # Express app setup
└── index.ts         # Server entry point
```

## 🔒 Security Features

- **Nonce-based Authentication**: Prevents replay attacks
- **Time-limited Challenges**: 5-minute expiry on signature requests
- **JWT Session Management**: Secure token-based authentication
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Input Validation**: Comprehensive request validation
- **Helmet.js**: Security headers
- **Gas Safety Checks**: Automatic gas estimation with buffers
- **Max Deposit Limits**: Configurable maximum deposit amounts

## 🛠️ Development

```bash
# Run in development mode with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint

# Format code
npm run format

# Open Prisma Studio
npm run prisma:studio
```

## 📦 Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Cache/Queue**: Redis + BullMQ
- **Web3**: ethers.js v6
- **Authentication**: JWT
- **Security**: Helmet, CORS, Rate Limiting

## 🧪 Testing Flow

1. **Get Sepolia ETH**: Use faucet to get testnet ETH
2. **Deploy Contracts**: Deploy MockVault and test token
3. **Request Challenge**: POST to `/api/auth/challenge`
4. **Sign Message**: Use MetaMask or web3 wallet to sign
5. **Verify Signature**: POST to `/api/auth/verify`
6. **Approve Token**: Call `approve()` on ERC-20 token
7. **Check Allowance**: GET `/api/vault/allowance`
8. **Construct Deposit**: POST to `/api/vault/deposit`
9. **Sign Transaction**: Sign the returned transaction
10. **Submit Transaction**: POST to `/api/vault/submit`
11. **Monitor Events**: Background listener updates portfolio automatically

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `PORT` | Server port | No (default: 3000) |
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `REDIS_HOST` | Redis host | No (default: localhost) |
| `REDIS_PORT` | Redis port | No (default: 6379) |
| `JWT_SECRET` | Secret for JWT signing | Yes |
| `RPC_URL` | Ethereum RPC endpoint | Yes |
| `MOCK_VAULT_ADDRESS` | Deployed vault contract address | Yes |
| `MOCK_TOKEN_ADDRESS` | ERC-20 token address | Yes |

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Ensure PostgreSQL is running
# Update DATABASE_URL in .env
npm run prisma:generate
```

### Redis Connection Issues
```bash
# Ensure Redis is running
# Check REDIS_HOST and REDIS_PORT
```

### Event Listener Not Working
- Verify `RPC_URL` is valid
- Check `MOCK_VAULT_ADDRESS` is deployed
- Ensure contract has `Deposit` event

## 📄 License

ISC

## 🤝 Contributing

This is an evaluation project. For production use, implement additional features:
- Comprehensive test coverage
- API documentation (Swagger)
- Logging (Winston/Pino)
- Monitoring (Prometheus)
- Docker containerization
- CI/CD pipeline
