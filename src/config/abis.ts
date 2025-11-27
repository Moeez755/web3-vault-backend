export const MOCK_VAULT_ABI = [
  'function deposit(uint256 amount, address tokenAddress) external',
  'function getVaultBalance(address user, address tokenAddress) view returns (uint256)',
  'event Deposit(address indexed user, address indexed token, uint256 amount, uint256 vaultShares)',
];

export const ERC20_ABI = [
  'function approve(address spender, uint256 amount) returns (bool)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function balanceOf(address account) view returns (uint256)',
  'function symbol() view returns (string)',
];
