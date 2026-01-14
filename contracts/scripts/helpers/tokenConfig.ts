import * as fs from "node:fs";
import * as path from "node:path";
import * as dotenv from "dotenv";

dotenv.config();

export type TokenConfig = {
  name: string;
  symbol: string;
  decimals: number;
  totalSupply: bigint;
  initialRecipient: string;
};

const DEFAULTS: TokenConfig = {
  name: "DMX Token",
  symbol: "DMX",
  decimals: 18,
  totalSupply: BigInt(0),
  initialRecipient: ""
};

export function getTokenConfig(): TokenConfig {
  const name = process.env.DMX_NAME ?? DEFAULTS.name;
  const symbol = process.env.DMX_SYMBOL ?? DEFAULTS.symbol;
  const decimals = Number(process.env.DMX_DECIMALS ?? DEFAULTS.decimals);
  const totalSupplyRaw = process.env.DMX_TOTAL_SUPPLY ?? DEFAULTS.totalSupply.toString();
  const initialRecipient = process.env.DMX_INITIAL_RECIPIENT ?? DEFAULTS.initialRecipient;

  if (Number.isNaN(decimals) || decimals < 0 || decimals > 255) {
    throw new Error("DMX_DECIMALS must be a valid uint8 value");
  }

  let totalSupply: bigint;
  try {
    totalSupply = BigInt(totalSupplyRaw);
  } catch (error) {
    throw new Error("DMX_TOTAL_SUPPLY must be a valid integer string");
  }

  return {
    name,
    symbol,
    decimals,
    totalSupply,
    initialRecipient
  };
}

export function persistDeployment(networkName: string, data: Record<string, unknown>) {
  const deploymentsDir = path.join(__dirname, "..", "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir, { recursive: true });
  }
  const targetFile = path.join(deploymentsDir, `${networkName}.json`);
  fs.writeFileSync(targetFile, JSON.stringify(data, null, 2));
}
