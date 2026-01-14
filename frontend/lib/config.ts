export const TOKEN_ADDRESS = process.env.NEXT_PUBLIC_TOKEN_ADDRESS ?? "";
export const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL ?? "";

export function hasTokenConfig() {
  return Boolean(TOKEN_ADDRESS && RPC_URL);
}
