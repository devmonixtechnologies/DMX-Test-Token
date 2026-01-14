// SPDX-License-Identifier: MIT
pragma solidity ^0.8.23;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title DMXToken
 * @notice Basic ERC20 token with owner-controlled minting and burning hooks.
 * @dev Initial supply is minted to the deployer-provided recipient at deployment.
 */
contract DMXToken is ERC20, Ownable {
    constructor(
        string memory name_,
        string memory symbol_,
        uint8 decimals_,
        uint256 initialSupply_,
        address initialRecipient
    ) ERC20(name_, symbol_) Ownable(msg.sender) {
        require(initialRecipient != address(0), "DMXToken: zero recipient");
        _mint(initialRecipient, initialSupply_);
        _decimals = decimals_;
    }

    uint8 private _decimals;

    function decimals() public view override returns (uint8) {
        return _decimals;
    }

    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }

    function burn(address from, uint256 amount) external onlyOwner {
        _burn(from, amount);
    }
}
