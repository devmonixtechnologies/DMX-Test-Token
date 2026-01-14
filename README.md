# DMX TOKEN Monorepo

DMX TOKEN is an ERC-20 token deployed to Ethereum mainnet with a companion dApp for holders to inspect balances and transfer tokens. This repo contains:

1. `contracts/` – Hardhat workspace for the DMXToken smart contract, tests, deployment + verification scripts.
2. `frontend/` – Next.js interface for connecting a wallet, inspecting token metadata, and initiating transfers.

## Prerequisites

- Node.js 18+
- npm 9+
- MetaMask or another injected wallet (for the dApp)

---

## Smart Contract Workspace (`contracts/`)

### Install

```bash
cd contracts
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and supply values:

```
MAINNET_RPC_URL=https://mainnet.infura.io/v3/...
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/...
PRIVATE_KEY=0xyourdeployerprivatekey
ETHERSCAN_API_KEY=your_etherscan_key

DMX_NAME=DMX Token
DMX_SYMBOL=DMX
DMX_DECIMALS=18
DMX_TOTAL_SUPPLY=1000000000000000000000000 # 1M tokens @ 18 decimals
DMX_INITIAL_RECIPIENT=0xRecipientOfInitialSupply
```

### Development

| Command | Purpose |
| --- | --- |
| `npm run build` | Compile contracts. |
| `npm run test` | Run Hardhat tests. |
| `npm run deploy:sepolia` | Deploy using env config to Sepolia. |
| `npm run deploy:mainnet` | Deploy to Ethereum mainnet. |
| `npm run verify:sepolia` / `npm run verify:mainnet` | Verify contract on Etherscan using saved deployment metadata. |

Deployment and verification scripts expect a corresponding JSON file under `contracts/deployments/<network>.json`. The deploy script writes it automatically.

---

## Frontend Workspace (`frontend/`)

### Install

```bash
cd frontend
npm install
```

### Environment Variables

Copy `.env.local.example` to `.env.local`:

```
NEXT_PUBLIC_RPC_URL=https://mainnet.infura.io/v3/...
NEXT_PUBLIC_TOKEN_ADDRESS=0xYourDeployedTokenAddress
```

The RPC is used for read-only calls while the connected wallet handles signing.

### Development

```bash
npm run dev
```

Open http://localhost:3000 to access the dashboard. Features include:

- Connect wallet via injected provider.
- Display token metadata (name, symbol, decimals, total supply).
- Show connected wallet balance and USD-style formatting.
- Transfer DMX to another address with inline validation and transaction status feedback.

---

## Next Steps After Tokenomics Finalization

1. Update `.env` with the finalized name, symbol, decimals, supply, and recipient.
2. Deploy via `npm run deploy:mainnet`.
3. Update `frontend/.env.local` with the on-chain contract address and preferred RPC endpoint.
4. Rebuild the frontend (`npm run build`) and redeploy the static assets (Vercel, Netlify, etc.).

Let me know once final tokenomics are ready and we can lock deployments + configuration values.
