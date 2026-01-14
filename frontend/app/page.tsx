"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ethers } from "ethers";
import { DMX_TOKEN_ABI } from "@/lib/abi";
import { TOKEN_ADDRESS, RPC_URL, hasTokenConfig } from "@/lib/config";

declare global {
  interface Window {
    ethereum?: {
      isMetaMask?: boolean;
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
      on?: (event: string, handler: (...args: unknown[]) => void) => void;
      removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
    };
  }
}

type TokenMeta = {
  name: string;
  symbol: string;
  decimals: number;
  totalSupply: bigint;
};

const numberFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 6
});

const shortAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

export default function Home() {
  const [meta, setMeta] = useState<TokenMeta | null>(null);
  const [metaLoading, setMetaLoading] = useState(false);
  const [metaError, setMetaError] = useState<string | null>(null);

  const [account, setAccount] = useState<string | null>(null);
  const [balance, setBalance] = useState<string>("0");
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [transferTo, setTransferTo] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [txStatus, setTxStatus] = useState<"idle" | "pending" | "success" | "error">("idle");
  const [txMessage, setTxMessage] = useState<string | null>(null);

  const [isConnecting, setIsConnecting] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);

  const rpcProvider = useMemo(() => {
    if (!RPC_URL) return null;
    return new ethers.JsonRpcProvider(RPC_URL);
  }, []);

  const contractRead = useMemo(() => {
    if (!TOKEN_ADDRESS || !rpcProvider) return null;
    return new ethers.Contract(TOKEN_ADDRESS, DMX_TOKEN_ABI, rpcProvider);
  }, [rpcProvider]);

  const loadMetadata = useCallback(async () => {
    if (!contractRead) return;
    try {
      setMetaLoading(true);
      setMetaError(null);
      const [name, symbol, decimals, totalSupply] = await Promise.all([
        contractRead.name(),
        contractRead.symbol(),
        contractRead.decimals(),
        contractRead.totalSupply()
      ]);
      setMeta({ name, symbol, decimals, totalSupply });
    } catch (error) {
      console.error(error);
      setMetaError("Unable to fetch token metadata. Check RPC URL and contract address.");
    } finally {
      setMetaLoading(false);
    }
  }, [contractRead]);

  const loadBalance = useCallback(async () => {
    if (!contractRead || !account || !meta) return;
    try {
      setBalanceLoading(true);
      const balanceRaw: bigint = await contractRead.balanceOf(account);
      setBalance(ethers.formatUnits(balanceRaw, meta.decimals));
    } catch (error) {
      console.error(error);
    } finally {
      setBalanceLoading(false);
    }
  }, [contractRead, account, meta]);

  useEffect(() => {
    if (!hasTokenConfig()) return;
    loadMetadata();
  }, [loadMetadata]);

  useEffect(() => {
    loadBalance();
  }, [loadBalance]);

  useEffect(() => {
    if (!window.ethereum?.on) return;
    const handler = (accounts: unknown) => {
      if (Array.isArray(accounts) && accounts.length > 0 && typeof accounts[0] === "string") {
        setAccount(accounts[0]);
      } else {
        setAccount(null);
      }
    };
    window.ethereum.on("accountsChanged", handler as (...args: unknown[]) => void);
    return () => {
      window.ethereum?.removeListener?.("accountsChanged", handler as (...args: unknown[]) => void);
    };
  }, []);

  const handleConnect = async () => {
    if (!window.ethereum) {
      setConnectError("No injected wallet detected. Install MetaMask to continue.");
      return;
    }
    try {
      setIsConnecting(true);
      setConnectError(null);
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      setAccount(await signer.getAddress());
      loadBalance();
    } catch (error) {
      console.error(error);
      setConnectError("Wallet connection rejected.");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleTransfer = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!window.ethereum) {
      setTxStatus("error");
      setTxMessage("Wallet not available.");
      return;
    }
    if (!TOKEN_ADDRESS || !meta) {
      setTxStatus("error");
      setTxMessage("Token configuration missing.");
      return;
    }
    try {
      setTxStatus("pending");
      setTxMessage("Awaiting confirmation...");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(TOKEN_ADDRESS, DMX_TOKEN_ABI, signer);
      const amountWei = ethers.parseUnits(transferAmount, meta.decimals);
      const tx = await contract.transfer(transferTo, amountWei);
      setTxMessage("Transaction submitted. Waiting for settlement...");
      await tx.wait();
      setTxStatus("success");
      setTxMessage("Transfer confirmed!");
      setTransferAmount("");
      setTransferTo("");
      loadBalance();
    } catch (error) {
      console.error(error);
      setTxStatus("error");
      setTxMessage("Transfer failed. Check console for details.");
    }
  };

  const disableTransfer =
    !account || !transferTo || !transferAmount || txStatus === "pending" || !meta;

  const formattedSupply = useMemo(() => {
    if (!meta) return null;
    return numberFormatter.format(Number(ethers.formatUnits(meta.totalSupply, meta.decimals)));
  }, [meta]);

  return (
    <main style={{ minHeight: "100vh", padding: "4rem 1rem" }}>
      <section
        className="glass-card"
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "3rem",
          display: "flex",
          flexDirection: "column",
          gap: "2.5rem"
        }}
      >
        <header style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <span className="gradient-pill">
            DMX TOKEN <span style={{ fontSize: "0.65rem" }}>Mainnet Ready</span>
          </span>
          <div>
            <h1 style={{ fontSize: "3.2rem", margin: 0 }}>Digital Momentum eXchange</h1>
            <p style={{ color: "var(--muted)", maxWidth: 720 }}>
              DMX TOKEN is a precision-focused ERC-20 asset engineered for real-world settlements,
              with transparent supply mechanics and an immersive holder experience.
            </p>
          </div>
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
            <button
              onClick={handleConnect}
              disabled={isConnecting}
              style={{
                padding: "0.85rem 1.8rem",
                borderRadius: 999,
                border: "none",
                background: "linear-gradient(135deg, var(--accent), var(--accent-strong))",
                color: "#02101a",
                fontWeight: 600,
                fontSize: "1rem"
              }}
            >
              {account ? `Connected: ${shortAddress(account)}` : isConnecting ? "Connecting..." : "Connect Wallet"}
            </button>
            {connectError && <p style={{ color: "var(--danger)" }}>{connectError}</p>}
          </div>
        </header>

        {!hasTokenConfig() ? (
          <div
            className="glass-card"
            style={{ padding: "1.5rem", border: "1px dashed var(--danger)", background: "rgba(255, 95, 124, 0.08)" }}
          >
            <p style={{ margin: 0 }}>
              Token address or RPC URL missing. Populate <code>.env.local</code> with
              <code>NEXT_PUBLIC_TOKEN_ADDRESS</code> and <code>NEXT_PUBLIC_RPC_URL</code>.
            </p>
          </div>
        ) : (
          <>
            <section
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "1.5rem"
              }}
            >
              <div className="glass-card" style={{ padding: "1.5rem" }}>
                <h3 style={{ margin: "0 0 0.5rem" }}>Token</h3>
                {metaLoading ? (
                  <p>Loading...</p>
                ) : metaError ? (
                  <p style={{ color: "var(--danger)" }}>{metaError}</p>
                ) : meta ? (
                  <>
                    <p style={{ fontSize: "2rem", margin: 0 }}>{meta.name}</p>
                    <p style={{ color: "var(--muted)" }}>{meta.symbol}</p>
                  </>
                ) : (
                  <p>Metadata unavailable</p>
                )}
              </div>
              <div className="glass-card" style={{ padding: "1.5rem" }}>
                <h3 style={{ margin: "0 0 0.5rem" }}>Total Supply</h3>
                {metaLoading ? (
                  <p>Loading...</p>
                ) : meta ? (
                  <p style={{ fontSize: "2rem", margin: 0 }}>{formattedSupply}</p>
                ) : (
                  <p>—</p>
                )}
              </div>
              <div className="glass-card" style={{ padding: "1.5rem" }}>
                <h3 style={{ margin: "0 0 0.5rem" }}>Your Balance</h3>
                {account ? (
                  balanceLoading ? (
                    <p>Refreshing...</p>
                  ) : (
                    <p style={{ fontSize: "2rem", margin: 0 }}>
                      {numberFormatter.format(Number(balance))} {meta?.symbol ?? ""}
                    </p>
                  )
                ) : (
                  <p style={{ color: "var(--muted)" }}>Connect to view balance.</p>
                )}
              </div>
            </section>

            <section
              className="glass-card"
              style={{
                padding: "2rem",
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: "2rem"
              }}
            >
              <div>
                <h2 style={{ marginTop: 0 }}>Transfer DMX</h2>
                <p style={{ color: "var(--muted)" }}>
                  Send DMX tokens to another address. Transactions execute directly on the connected wallet.
                </p>
                <ul style={{ color: "var(--muted)" }}>
                  <li>Ledger-ready precision with configurable decimals.</li>
                  <li>Owner-guarded mint & burn hooks.</li>
                  <li>Immutable ERC-20 compliance.</li>
                </ul>
              </div>

              <form onSubmit={handleTransfer} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <label style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <span>Recipient Address</span>
                  <input
                    type="text"
                    value={transferTo}
                    onChange={(e) => setTransferTo(e.target.value)}
                    placeholder="0x..."
                    style={{
                      padding: "0.85rem 1rem",
                      borderRadius: 12,
                      border: "1px solid rgba(255,255,255,0.15)",
                      background: "rgba(0,0,0,0.2)",
                      color: "var(--text)"
                    }}
                  />
                </label>
                <label style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <span>Amount</span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    placeholder="0.0"
                    style={{
                      padding: "0.85rem 1rem",
                      borderRadius: 12,
                      border: "1px solid rgba(255,255,255,0.15)",
                      background: "rgba(0,0,0,0.2)",
                      color: "var(--text)"
                    }}
                  />
                </label>
                <button
                  type="submit"
                  disabled={disableTransfer}
                  style={{
                    padding: "0.85rem 1rem",
                    borderRadius: 12,
                    border: "none",
                    background: disableTransfer ? "rgba(255,255,255,0.1)" : "linear-gradient(135deg,#53ffe1,#2de1c2)",
                    color: disableTransfer ? "rgba(255,255,255,0.4)" : "#041119",
                    fontWeight: 600,
                    fontSize: "1rem"
                  }}
                >
                  {txStatus === "pending" ? "Processing..." : "Send DMX"}
                </button>
                {txMessage && (
                  <p
                    style={{
                      color:
                        txStatus === "success" ? "var(--success)" : txStatus === "error" ? "var(--danger)" : "var(--muted)"
                    }}
                  >
                    {txMessage}
                  </p>
                )}
              </form>
            </section>
          </>
        )}
      </section>
    </main>
  );
}
