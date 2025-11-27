import { randomBytes } from 'crypto';

export const generateNonce = (): string => {
  return randomBytes(32).toString('hex');
};

export const createSignatureMessage = (walletAddress: string, nonce: string): string => {
  return `Sign this message to authenticate with Web3 Vault.\n\nWallet: ${walletAddress}\nNonce: ${nonce}\n\nThis request will expire in 5 minutes.`;
};

export const isValidEthereumAddress = (address: string): boolean => {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};
