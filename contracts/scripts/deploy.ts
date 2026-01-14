import { ethers, network } from "hardhat";
import { getTokenConfig, persistDeployment } from "./helpers/tokenConfig";

async function main() {
  const deployer = await ethers.getSigner();
  console.log(`Deploying DMXToken with deployer ${deployer.address} on ${network.name}`);

  const tokenConfig = getTokenConfig();
  if (!tokenConfig.initialRecipient) {
    throw new Error("DMX_INITIAL_RECIPIENT must be set in the environment");
  }
  if (tokenConfig.totalSupply === BigInt(0)) {
    console.warn("Warning: total supply is zero. Token will be deployed with no initial supply.");
  }

  const factory = await ethers.getContractFactory("DMXToken");
  const contract = await factory.deploy(
    tokenConfig.name,
    tokenConfig.symbol,
    tokenConfig.decimals,
    tokenConfig.totalSupply,
    tokenConfig.initialRecipient
  );

  await contract.waitForDeployment();
  const address = await contract.getAddress();
  console.log(`DMXToken deployed at ${address}`);

  persistDeployment(network.name, {
    address,
    deployer: deployer.address,
    tokenConfig,
    deployedAt: new Date().toISOString()
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
