# API Testing Guide

Quick reference for testing all API endpoints using curl or any HTTP client.

## Base URL

```
http://localhost:3000/api
```

## 1. Health Check

### GET /health

```bash
curl http://localhost:3000/api/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-11-27T10:30:00.000Z"
}
```

---

## 2. Authentication Flow

### POST /auth/challenge

Generate a signature challenge.

```bash
curl -X POST http://localhost:3000/api/auth/challenge \
  -H "Content-Type: application/json" \
  -d '{
    "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "message": "Sign this message to authenticate with Web3 Vault.\n\nWallet: 0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb\nNonce: abc123...\n\nThis request will expire in 5 minutes.",
    "nonce": "abc123..."
  }
}
```

**Next Step:** Sign the `message` with your wallet (MetaMask, ethers.js, etc.)

### POST /auth/verify

Verify signature and receive JWT token.

```bash
curl -X POST http://localhost:3000/api/auth/verify \
  -H "Content-Type: application/json" \
  -d '{
    "walletAddress": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
    "signature": "0x..."
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "userId": "550e8400-e29b-41d4-a716-446655440000"
  }
}
```

**Save the `token`** - you'll need it for all vault endpoints.

---

## 3. Vault Operations (Authenticated)

All vault endpoints require the JWT token in the Authorization header.

### GET /vault/allowance

Check ERC-20 token allowance for the vault.

```bash
curl -X GET "http://localhost:3000/api/vault/allowance?tokenAddress=0xYourTokenAddress" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "allowance": "1000000000000000000"
  }
}
```

**If allowance is 0**, you need to approve the vault first (see "Approve Token" section).

### POST /vault/deposit

Construct an unsigned deposit transaction.

```bash
curl -X POST http://localhost:3000/api/vault/deposit \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": "100",
    "tokenAddress": "0xYourTokenAddress"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "transaction": {
      "to": "0xVaultAddress",
      "data": "0x...",
      "value": "0",
      "gasLimit": "150000",
      "maxFeePerGas": "20000000000",
      "maxPriorityFeePerGas": "1500000000"
    }
  }
}
```

**Next Step:** Sign this transaction with your wallet.

### POST /vault/submit

Submit signed transaction to the blockchain.

```bash
curl -X POST http://localhost:3000/api/vault/submit \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "signedTransaction": "0x..."
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "txHash": "0x123abc...",
    "status": "pending"
  }
}
```

The transaction will be monitored automatically. Check Sepolia Etherscan with the txHash.

### GET /vault/balance

Get your vault balance for a specific token.

```bash
curl -X GET "http://localhost:3000/api/vault/balance?tokenAddress=0xYourTokenAddress" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "balance": "100000000000000000000"
  }
}
```

### GET /vault/portfolio

Get your complete portfolio with all deposits.

```bash
curl -X GET http://localhost:3000/api/vault/portfolio \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "deposits": [
      {
        "id": "uuid",
        "tokenAddress": "0x...",
        "amount": "100000000000000000000",
        "vaultShares": "100000000000000000000",
        "txHash": "0x...",
        "blockNumber": 12345,
        "confirmed": true,
        "createdAt": "2025-11-27T10:00:00.000Z"
      }
    ],
    "balances": [
      {
        "tokenAddress": "0x...",
        "total": "100000000000000000000",
        "confirmed": "100000000000000000000",
        "pending": "0"
      }
    ]
  }
}
```

---

## 4. Complete Workflow Example

### Step 1: Approve Token (On-Chain)

Before depositing, approve the vault contract to spend your tokens.

Using ethers.js:

```javascript
const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, signer);
const tx = await tokenContract.approve(vaultAddress, ethers.parseEther("1000"));
await tx.wait();
```

Using MetaMask:
1. Go to token contract on Etherscan
2. Connect wallet
3. Call `approve(vaultAddress, amount)`

### Step 2: Authenticate

```bash
# 1. Request challenge
curl -X POST http://localhost:3000/api/auth/challenge \
  -H "Content-Type: application/json" \
  -d '{"walletAddress": "0xYourAddress"}'

# 2. Sign the message with your wallet

# 3. Verify signature
curl -X POST http://localhost:3000/api/auth/verify \
  -H "Content-Type: application/json" \
  -d '{
    "walletAddress": "0xYourAddress",
    "signature": "0xYourSignature"
  }'

# Save the JWT token from response
```

### Step 3: Check Allowance

```bash
curl -X GET "http://localhost:3000/api/vault/allowance?tokenAddress=0xTokenAddress" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Step 4: Deposit

```bash
# 1. Construct transaction
curl -X POST http://localhost:3000/api/vault/deposit \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": "100",
    "tokenAddress": "0xTokenAddress"
  }'

# 2. Sign the transaction with your wallet

# 3. Submit signed transaction
curl -X POST http://localhost:3000/api/vault/submit \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"signedTransaction": "0xSignedTx"}'
```

### Step 5: Check Portfolio

```bash
curl -X GET http://localhost:3000/api/vault/portfolio \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 5. Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

### Common Errors

**401 Unauthorized**
```json
{
  "success": false,
  "error": "No token provided"
}
```
Solution: Include `Authorization: Bearer <token>` header

**400 Bad Request**
```json
{
  "success": false,
  "error": "Missing required fields: walletAddress"
}
```
Solution: Check request body includes all required fields

**400 Validation Error**
```json
{
  "success": false,
  "error": "Invalid Ethereum address"
}
```
Solution: Ensure wallet address is valid (0x + 40 hex chars)

---

## 6. Testing with Postman

Import this collection structure:

```json
{
  "info": {
    "name": "Web3 Vault API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "url": "http://localhost:3000/api/health"
      }
    },
    {
      "name": "Auth Challenge",
      "request": {
        "method": "POST",
        "url": "http://localhost:3000/api/auth/challenge",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {
          "mode": "raw",
          "raw": "{\"walletAddress\": \"{{walletAddress}}\"}"
        }
      }
    }
  ],
  "variable": [
    {"key": "walletAddress", "value": "0x..."},
    {"key": "token", "value": ""}
  ]
}
```

---

## 7. JavaScript/TypeScript Client Example

```typescript
import axios from 'axios';
import { ethers } from 'ethers';

const API_BASE = 'http://localhost:3000/api';
const wallet = new ethers.Wallet('YOUR_PRIVATE_KEY');
const provider = new ethers.JsonRpcProvider('RPC_URL');
const signer = wallet.connect(provider);

// 1. Authenticate
async function authenticate() {
  // Request challenge
  const { data: challengeData } = await axios.post(`${API_BASE}/auth/challenge`, {
    walletAddress: wallet.address,
  });

  // Sign message
  const signature = await signer.signMessage(challengeData.data.message);

  // Verify signature
  const { data: authData } = await axios.post(`${API_BASE}/auth/verify`, {
    walletAddress: wallet.address,
    signature,
  });

  return authData.data.token;
}

// 2. Make deposit
async function deposit(token: string, amount: string, tokenAddress: string) {
  const headers = { Authorization: `Bearer ${token}` };

  // Construct transaction
  const { data } = await axios.post(
    `${API_BASE}/vault/deposit`,
    { amount, tokenAddress },
    { headers }
  );

  // Sign transaction
  const signedTx = await signer.signTransaction(data.data.transaction);

  // Submit transaction
  const { data: submitData } = await axios.post(
    `${API_BASE}/vault/submit`,
    { signedTransaction: signedTx },
    { headers }
  );

  console.log('Transaction hash:', submitData.data.txHash);
}

// Usage
const token = await authenticate();
await deposit(token, '100', '0xTokenAddress');
```

---

## Notes

- All amounts are in wei (use `ethers.parseEther()` to convert from ETH)
- Wallet addresses must be checksummed or lowercase
- JWT tokens expire after 24 hours (configurable)
- Nonce challenges expire after 5 minutes
- Gas estimates include 20% buffer for safety
