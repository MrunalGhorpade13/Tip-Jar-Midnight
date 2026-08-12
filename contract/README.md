# Contract Workspace — Midnight Compact

This folder contains the **Compact smart contract** and compilation/deployment scripts for the Private Tip Jar.

## Files

- `src/tipjar.compact` — The Compact smart contract source (ZK circuit + public ledger state)
- `scripts/deploy.ts` — Deployment and interaction script (Phase 1)

## How to Compile `tipjar.compact`

Midnight's `compactc` compiler transforms `.compact` files into ZK circuits (`.zkir`) and TypeScript contract bindings.

### Option A: Using Docker (Recommended for devnet setup)
```bash
docker run --rm -v "%cd%:/workspace" -w /workspace midnightntwrk/compactc src/tipjar.compact --output managed
```

### Option B: Using Installed `compactc` Binary
```bash
compactc src/tipjar.compact --output managed
```

## Contract Overview & Concepts

```compact
export ledger creator: Bytes<32>;   // Creator's ID on-chain
export ledger totalTips: Counter;   // Count of tips (NOT amounts!)
export ledger active: Boolean;      // Active status

witness tipperBalance(): Uint<64>; // Private tipper balance (never leaves device)
witness tipAmount(): Uint<64>;     // Private chosen tip amount (never leaves device)

export circuit sendTip(): [] {
  assert(active, "Jar closed");
  assert(tipAmount() > 0, "Tip must be > 0");
  assert(tipperBalance() >= tipAmount(), "Insufficient balance");
  totalTips.increment(1);
}
```
