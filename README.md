# Private Tip Jar — Midnight Blockchain

> Privacy-preserving tipping dApp. Supporters tip creators without exposing
> their wallet address or tip amount publicly on-chain.

## Architecture

- **`/contract`** — Compact smart contract (ZK circuit + ledger state)
- **`/frontend`** — React + Vite + TypeScript + Tailwind + Framer Motion UI

---

## Ubuntu Quick Start

> **Requires:** Ubuntu with Docker Engine, Node.js ≥ 18, and the Midnight `compact` CLI installed.
> Install Compact CLI (one-time): `curl --proto '=https' --tlsv1.2 -LsSf https://github.com/midnightntwrk/compact/releases/latest/download/compact-installer.sh | sh && compact update`

```bash
# Clone and install all npm dependencies
git clone <repo-url> tip-jar-midnight && cd tip-jar-midnight
npm install

# (One-time) Bootstrap Ubuntu tools + Midnight devnet clone
chmod +x setup.sh compile.sh devnet.sh deploy.sh
./setup.sh

# Terminal 1 — Start the local Midnight devnet (Docker)
./devnet.sh

# Terminal 2 — Compile the Compact smart contract
./compile.sh

# Terminal 2 — Deploy contract to devnet + smoke-test
./deploy.sh

# Terminal 2 — Start the frontend UI
npm run dev
```

---

## Phase Roadmap

| Phase | Goal | Status |
|---|---|---|
| 0 | Monorepo scaffold + toolchain setup | ✅ Done |
| 1 | Contract core — compile + deploy to devnet | 🔄 In Progress |
| 2 | Wallet + contract integration (Lace + testnet) | ⏳ |
| 3 | Full frontend UI with real wallet calls | ⏳ |
| 4 | Polish + demo prep | ⏳ |
| 5 | Multi-creator + leaderboard (stretch) | ⏳ |

---

## Script Reference

| Script | What it does |
|---|---|
| `./setup.sh` | Checks prerequisites, installs deps, clones devnet |
| `./devnet.sh` | Starts Midnight local devnet via Docker |
| `./compile.sh` | Compiles `tipjar.compact` → `contract/managed/` |
| `./deploy.sh` | Deploys contract + runs smoke-test (sendTip + verify totalTips) |
| `npm run dev` | Starts the frontend dev server |

---

## Midnight Concepts (Quick Reference)

| Term | What it means |
|---|---|
| **Ledger** | Public on-chain state — anyone can read it |
| **Witness** | Private values that live only on the user's device, never broadcast |
| **Circuit** | ZK logic that runs locally; generates a proof without revealing inputs |
| **Shielded tx** | Only the proof + encrypted transaction reach the network |

---

## Devnet Service Ports

| Service | Port | URL |
|---|---|---|
| Midnight Node (WebSocket) | 9944 | `ws://localhost:9944` |
| Indexer (GraphQL) | 8088 | `http://localhost:8088/api/v1/graphql` |
| Proof Server | 6300 | `http://localhost:6300` |

---

## Requirements

- Node.js ≥ 18
- Ubuntu with Docker Engine (for Midnight local devnet + proof server)
- `compact` CLI — install once via the script above
- Lace wallet (Midnight edition browser extension) for Phase 2+

## Environment Setup

```bash
# 1. Install compact CLI (once)
curl --proto '=https' --tlsv1.2 -LsSf \
  https://github.com/midnightntwrk/compact/releases/latest/download/compact-installer.sh | sh
source ~/.bashrc && compact update

# 2. Clone midnight-local-dev devnet (if setup.sh not used)
git clone https://github.com/midnightntwrk/midnight-local-dev.git ~/midnight-local-dev
cd ~/midnight-local-dev && npm install

# 3. Start devnet (keep terminal open)
./devnet.sh

# 4. Install deps + compile + deploy
npm install && ./compile.sh && ./deploy.sh

# 5. Start frontend
npm run dev
```
