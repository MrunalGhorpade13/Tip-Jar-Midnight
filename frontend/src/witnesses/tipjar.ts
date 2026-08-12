/**
 * witnesses/tipjar.ts — ZK Witness factory for tipjar.compact
 *
 * Compact witnesses are private inputs that flow INTO the ZK circuit locally
 * on the user's device. They are NEVER broadcast to the network — only the
 * proof that they satisfy the circuit constraints is sent.
 *
 * Phase 1: values are supplied by the caller (mock / test values).
 * Phase 2: balance and secretKey come from the connected Lace wallet.
 *
 * Usage:
 *   import { buildWitnesses } from './witnesses/tipjar';
 *   const witnesses = buildWitnesses({ amount: 5n, balance: 100n });
 *   // pass `witnesses` into the Midnight SDK callTx options
 */

export interface TipjarWitnessInputs {
  /** The tip amount in tDUST base units (bigint, > 0) */
  amount: bigint;
  /** Tipper's local tDUST balance (bigint). Phase 1: caller-supplied. Phase 2: from Lace wallet. */
  balance: bigint;
  /**
   * Tipper's 32-byte secret key as a Uint8Array.
   * Phase 1: random bytes are fine for devnet smoke-testing.
   * Phase 2: derived from Lace wallet key material.
   */
  secretKey?: Uint8Array;
}

export interface CreatorWitnessInputs {
  /**
   * Creator's 32-byte secret key. Used in setActive() to prove ownership.
   * Phase 1: random bytes. Phase 2: from creator's Lace wallet.
   */
  secretKey?: Uint8Array;
}

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Generate cryptographically random 32 bytes (Node.js / browser compatible) */
function randomBytes32(): Uint8Array {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const buf = new Uint8Array(32);
    crypto.getRandomValues(buf);
    return buf;
  }
  // Node.js fallback
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { randomBytes } = require('crypto') as typeof import('crypto');
  return new Uint8Array(randomBytes(32));
}

// ─── Witness Factories ───────────────────────────────────────────────────────

/**
 * Build the three witness closures required by the `sendTip` circuit.
 *
 * The Midnight SDK will call each closure at proof-generation time to
 * obtain the private inputs to feed into the circuit.
 */
export function buildTipWitnesses(inputs: TipjarWitnessInputs) {
  const { amount, balance, secretKey = randomBytes32() } = inputs;

  if (amount <= 0n) {
    throw new Error(`Tip amount must be > 0, got ${amount}`);
  }
  if (balance < amount) {
    throw new Error(
      `Insufficient balance: balance=${balance}, amount=${amount}`,
    );
  }

  return {
    /**
     * tipperBalance — private witness: tipper's current tDUST balance.
     * The circuit asserts balance >= amount without revealing the value.
     */
    tipperBalance(): bigint {
      return balance;
    },

    /**
     * tipAmount — private witness: the chosen tip amount.
     * The circuit asserts amount > 0.
     */
    tipAmount(): bigint {
      return amount;
    },

    /**
     * tipperSecretKey — private witness: 32-byte secret key.
     * Used to authorise the private token transfer in the shielded pool.
     * Never leaves this device.
     */
    tipperSecretKey(): Uint8Array {
      return secretKey;
    },
  };
}

/**
 * Build the creator witness closure required by the `setActive` circuit.
 * Phase 1: any 32-byte key (no on-chain verification yet).
 * Phase 2: must match `hash(creatorSecretKey) == creator` on the ledger.
 */
export function buildCreatorWitnesses(inputs: CreatorWitnessInputs = {}) {
  const { secretKey = randomBytes32() } = inputs;

  return {
    /** creatorSecretKey — proves the caller is the tip jar's owner. */
    creatorSecretKey(): Uint8Array {
      return secretKey;
    },
  };
}
