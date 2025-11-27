<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Web3 Vault Backend - Project Setup Complete ✅

## Project Overview
Secure Web3 Vault & Portfolio Automation Core - Node.js/TypeScript backend for Ethereum smart contract interaction, wallet authentication, and real-time blockchain event tracking.

## Completed Setup Steps

- [x] Verify that the copilot-instructions.md file in the .github directory is created.
- [x] Clarify Project Requirements - Web3 Vault & Portfolio Automation Core
- [x] Scaffold the Project - Node.js/TypeScript with Express, Prisma, ethers.js
- [x] Customize the Project - Implemented all Phase 1-3 requirements
- [x] Install Required Extensions - N/A (no specific extensions required)
- [x] Compile the Project - TypeScript compilation successful
- [x] Create and Run Task - Development server task created
- [x] Launch the Project - Ready to launch (requires environment setup)
- [x] Ensure Documentation is Complete - README.md created with full documentation

## Next Steps for Development

1. **Setup Environment**:
   - Copy `.env.example` to `.env`
   - Configure PostgreSQL connection (`DATABASE_URL`)
   - Configure Redis connection (optional for development)
   - Add Ethereum RPC URL (Sepolia testnet)
   - Deploy MockVault contract and update address

2. **Database Setup**:
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

3. **Start Development**:
   ```bash
   npm run dev
   ```

## Project Features

### Phase 1: Wallet Authentication ✅
- Challenge-response signature flow
- JWT session management
- Secure wallet-to-user mapping

### Phase 2: Smart Contract Interaction ✅
- ERC-20 allowance checking
- Transaction construction with gas estimation
- Transaction broadcasting and monitoring

### Phase 3: Event Tracking ✅
- Real-time blockchain event listener
- Background job processing with BullMQ
- Automatic portfolio state updates

## Tech Stack
- Node.js + TypeScript
- Express.js for REST API
- Prisma ORM + PostgreSQL
- Redis + BullMQ for job processing
- ethers.js for Web3 interaction
- JWT for authentication

## API Endpoints
- `POST /api/auth/challenge` - Generate signature challenge
- `POST /api/auth/verify` - Verify signature and get JWT
- `GET /api/vault/allowance` - Check token allowance
- `POST /api/vault/deposit` - Construct deposit transaction
- `POST /api/vault/submit` - Submit signed transaction
- `GET /api/vault/balance` - Get vault balance
- `GET /api/vault/portfolio` - Get user portfolio
- `GET /api/health` - Health check

See README.md for complete documentation.

