import { ethers } from 'ethers';
import config from '../config';
import { MOCK_VAULT_ABI, ERC20_ABI } from '../config/abis';
import { ValidationError } from '../utils/errors';

export class Web3Service {
  private provider: ethers.JsonRpcProvider;
  private vaultContract: ethers.Contract;

  constructor() {
    this.provider = new ethers.JsonRpcProvider(config.rpcUrl);
    this.vaultContract = new ethers.Contract(
      config.mockVaultAddress,
      MOCK_VAULT_ABI,
      this.provider
    );
  }

  async getAllowance(walletAddress: string, tokenAddress: string): Promise<string> {
    const tokenContract = new ethers.Contract(tokenAddress, ERC20_ABI, this.provider);

    const allowance = await tokenContract.allowance(walletAddress, config.mockVaultAddress);

    return allowance.toString();
  }

  async constructDepositTransaction(
    walletAddress: string,
    tokenAddress: string,
    amount: string
  ): Promise<{
    to: string;
    data: string;
    value: string;
    gasLimit: string;
    maxFeePerGas: string;
    maxPriorityFeePerGas: string;
  }> {
    // Validate amount
    const amountBN = ethers.parseUnits(amount, 18);
    const maxAmountBN = ethers.parseUnits(config.maxDepositAmount, 18);

    if (amountBN > maxAmountBN) {
      throw new ValidationError(
        `Amount exceeds maximum allowed deposit of ${config.maxDepositAmount}`
      );
    }

    // Check allowance
    const allowance = await this.getAllowance(walletAddress, tokenAddress);
    if (BigInt(allowance) < amountBN) {
      throw new ValidationError(
        'Insufficient allowance. Please approve the vault contract first.'
      );
    }

    // Encode transaction data
    const iface = new ethers.Interface(MOCK_VAULT_ABI);
    const data = iface.encodeFunctionData('deposit', [amountBN, tokenAddress]);

    // Estimate gas
    const estimatedGas = await this.provider.estimateGas({
      from: walletAddress,
      to: config.mockVaultAddress,
      data,
    });

    const gasLimit = (estimatedGas * BigInt(Math.floor(config.gasLimitBuffer * 100))) / 100n;

    // Get fee data
    const feeData = await this.provider.getFeeData();

    return {
      to: config.mockVaultAddress,
      data,
      value: '0',
      gasLimit: gasLimit.toString(),
      maxFeePerGas: feeData.maxFeePerGas?.toString() || '0',
      maxPriorityFeePerGas: feeData.maxPriorityFeePerGas?.toString() || '0',
    };
  }

  async submitTransaction(signedTransaction: string): Promise<{
    txHash: string;
    status: string;
  }> {
    const tx = await this.provider.broadcastTransaction(signedTransaction);

    // Start monitoring in background
    this.monitorTransaction(tx.hash);

    return {
      txHash: tx.hash,
      status: 'pending',
    };
  }

  private async monitorTransaction(txHash: string): Promise<void> {
    try {
      const receipt = await this.provider.waitForTransaction(txHash, 1);

      if (receipt) {
        console.log(`✓ Transaction ${txHash} confirmed in block ${receipt.blockNumber}`);
        console.log(`Status: ${receipt.status === 1 ? 'Success' : 'Failed'}`);
      }
    } catch (error) {
      console.error(`Transaction monitoring failed for ${txHash}:`, error);
    }
  }

  async getVaultBalance(userAddress: string, tokenAddress: string): Promise<string> {
    const balance = await this.vaultContract.getVaultBalance(userAddress, tokenAddress);
    return balance.toString();
  }

  getProvider(): ethers.JsonRpcProvider {
    return this.provider;
  }

  getVaultContract(): ethers.Contract {
    return this.vaultContract;
  }
}

export default new Web3Service();
