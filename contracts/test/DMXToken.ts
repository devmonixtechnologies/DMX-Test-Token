import { expect } from "chai";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { ethers } from "hardhat";

async function deployFixture() {
  const [deployer, recipient, other] = await ethers.getSigners();

  const factory = await ethers.getContractFactory("DMXToken");
  const token = await factory.deploy("DMX Token", "DMX", 6, 1_000_000n, recipient.address);
  await token.waitForDeployment();

  return { deployer, recipient, other, token };
}

describe("DMXToken", () => {
  it("mints initial supply to recipient", async () => {
    const { token, recipient } = await loadFixture(deployFixture);
    const balance = await token.balanceOf(recipient.address);
    expect(balance).to.equal(1_000_000n);
  });

  it("returns custom decimals", async () => {
    const { token } = await loadFixture(deployFixture);
    expect(await token.decimals()).to.equal(6);
  });

  it("allows owner to mint", async () => {
    const { token, deployer, other } = await loadFixture(deployFixture);
    await expect(token.connect(deployer).mint(other.address, 500n)).to.emit(token, "Transfer");
    expect(await token.balanceOf(other.address)).to.equal(500n);
  });

  it("prevents non-owners from minting", async () => {
    const { token, other } = await loadFixture(deployFixture);
    await expect(token.connect(other).mint(other.address, 1n)).to.be.revertedWithCustomError(
      token,
      "OwnableUnauthorizedAccount"
    );
  });

  it("allows owner to burn arbitrary accounts", async () => {
    const { token, deployer, recipient } = await loadFixture(deployFixture);
    await token.connect(deployer).burn(recipient.address, 250n);
    const balance = await token.balanceOf(recipient.address);
    expect(balance).to.equal(999_750n);
  });
});
