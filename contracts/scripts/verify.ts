import * as fs from "node:fs";
import * as path from "node:path";
import { network, run } from "hardhat";

async function main() {
  const deploymentsDir = path.join(__dirname, "..", "deployments");
  const deploymentFile = path.join(deploymentsDir, `${network.name}.json`);

  if (!fs.existsSync(deploymentFile)) {
    throw new Error(`No deployment file found for network ${network.name} at ${deploymentFile}`);
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf-8"));
  const { address, tokenConfig } = deployment;

  if (!address || !tokenConfig) {
    throw new Error("Deployment file missing contract address or tokenConfig");
  }

  console.log(`Verifying DMXToken at ${address} on ${network.name}`);

  await run("verify:verify", {
    address,
    constructorArguments: [
      tokenConfig.name,
      tokenConfig.symbol,
      tokenConfig.decimals,
      tokenConfig.totalSupply,
      tokenConfig.initialRecipient
    ]
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
