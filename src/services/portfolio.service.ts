import prisma from '../config/database';

export class PortfolioService {
  async getUserPortfolio(userId: string) {
    const deposits = await prisma.deposit.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    // Aggregate balances by token
    const balances: Record<string, { total: bigint; confirmed: bigint }> = {};

    for (const deposit of deposits) {
      if (!balances[deposit.tokenAddress]) {
        balances[deposit.tokenAddress] = { total: 0n, confirmed: 0n };
      }

      const amount = BigInt(deposit.amount);
      balances[deposit.tokenAddress].total += amount;

      if (deposit.confirmed) {
        balances[deposit.tokenAddress].confirmed += amount;
      }
    }

    return {
      deposits,
      balances: Object.entries(balances).map(([tokenAddress, { total, confirmed }]) => ({
        tokenAddress,
        total: total.toString(),
        confirmed: confirmed.toString(),
        pending: (total - confirmed).toString(),
      })),
    };
  }

  async recordDeposit(
    userId: string,
    tokenAddress: string,
    amount: string,
    vaultShares: string,
    txHash: string,
    blockNumber: number
  ) {
    return prisma.deposit.create({
      data: {
        userId,
        tokenAddress: tokenAddress.toLowerCase(),
        amount,
        vaultShares,
        txHash,
        blockNumber,
        confirmed: false,
      },
    });
  }

  async confirmDeposit(txHash: string) {
    return prisma.deposit.update({
      where: { txHash },
      data: { confirmed: true },
    });
  }

  async getDepositByTxHash(txHash: string) {
    return prisma.deposit.findUnique({
      where: { txHash },
    });
  }
}

export default new PortfolioService();
