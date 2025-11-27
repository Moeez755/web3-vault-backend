// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MockVault
 * @dev Simple vault contract for testing deposit functionality
 * This contract accepts ERC-20 token deposits and tracks user balances
 */
contract MockVault is Ownable {
    // Maps user address => token address => balance (shares)
    mapping(address => mapping(address => uint256)) public userBalances;

    // The event required for the backend task
    event Deposit(
        address indexed user,
        address indexed token,
        uint256 amount,
        uint256 vaultShares
    );

    constructor() Ownable(msg.sender) {} // Sets the deployer as the owner

    /**
     * @dev Deposit tokens into the vault
     * @param amount Amount of tokens to deposit
     * @param tokenAddress Address of the ERC-20 token
     */
    function deposit(uint256 amount, address tokenAddress) external {
        require(amount > 0, "Amount must be greater than zero");

        // 1. Pull the tokens from the user's wallet to the Vault contract
        IERC20(tokenAddress).transferFrom(msg.sender, address(this), amount);

        // 2. Update the user's balance/shares in the Vault
        userBalances[msg.sender][tokenAddress] += amount;

        // 3. Emit the event for the backend to track
        emit Deposit(msg.sender, tokenAddress, amount, amount); // 1:1 share ratio
    }

    /**
     * @dev Get user's vault balance for a specific token
     * @param user User address
     * @param tokenAddress Token address
     * @return User's balance in the vault
     */
    function getVaultBalance(address user, address tokenAddress)
        public
        view
        returns (uint256)
    {
        return userBalances[user][tokenAddress];
    }
}
