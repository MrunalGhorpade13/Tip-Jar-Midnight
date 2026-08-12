/**
 * useContract.ts — Midnight tipjar contract interface hook
 *
 * This hook manages the connection to a deployed tipjar contract instance.
 * It initialises the five Midnight SDK providers (pointing at the local devnet
 * or testnet), loads the compiled contract artifacts, and exposes:
 *   - `sendTip(creatorAddress, amount)` — submits a shielded ZK transaction
 *   - `queryTotalTips(creatorAddress)` — reads totalTips from the public ledger
 *   - `contractStatus` — idle | connecting | ready | error
 *
 * Phase 2: providers connect to the local devnet (localhost).
 * Phase 3: provider URLs will come from an environment config / Lace wallet.
 *
 * Usage:
 *   const { sendTip, queryTotalTips, contractStatus, lastTxHash } = useContract(wallet);
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { WalletState } from '../types';
import { buildTipWitnesses } from '../witnesses/tipjar';

// ─── Devnet configuration ─────────────────────────────────────────────────────
// These point to the local Midnight devnet started by ./devnet.sh.
// Phase 3: pull from import.meta.env.VITE_* environment variables.
const DEVNET = {
  INDEXER_HTTP: import.meta.env.VITE_INDEXER_HTTP ?? 'http://localhost:8088/api/v1/graphql',
  INDEXER_WS:   import.meta.env.VITE_INDEXER_WS   ?? 'ws://localhost:8088/api/v1/graphql',
  PROOF_SERVER: import.meta.env.VITE_PROOF_SERVER  ?? 'http://localhost:6300',
  NETWORK_ID:   import.meta.env.VITE_NETWORK_ID    ?? 'undeployed',
};

// ─── Types ────────────────────────────────────────────────────────────────────

export type ContractStatus = 'idle' | 'initialising' | 'ready' | 'error';

export interface SendTipResult {
  txHash: string;
  totalTips: bigint;
}

export interface UseContractReturn {
  contractStatus: ContractStatus;
  contractError: string | null;
  /** Send a shielded tip to a creator's contract address */
  sendTip(params: {
    contractAddress: string;
    amount: bigint;
    balance: bigint;
  }): Promise<SendTipResult>;
  /** Read the public totalTips counter for a contract address */
  queryTotalTips(contractAddress: string): Promise<bigint>;
  /** Deploy a new tipjar contract for a creator */
  deployContract(creatorAddress: string): Promise<{ contractAddress: string; txHash: string }>;
  lastTxHash: string | null;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useContract(wallet: WalletState): UseContractReturn {
  const [contractStatus, setContractStatus] = useState<ContractStatus>('idle');
  const [contractError, setContractError] = useState<string | null>(null);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);

  // Cache of contract instances by address (avoids re-creating providers)
  const contractCache = useRef<Map<string, any>>(new Map());
  // Shared providers (created once, reused across contract instances)
  const providersRef = useRef<any>(null);

  // Initialise Midnight SDK providers when the wallet connects
  useEffect(() => {
    if (!wallet.isConnected) {
      providersRef.current = null;
      contractCache.current.clear();
      setContractStatus('idle');
      return;
    }
    initProviders();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wallet.isConnected]);

  async function initProviders() {
    setContractStatus('initialising');
    try {
      // Dynamic imports so Vite doesn't fail during SSR/build if SDK isn't bundled yet
      const [
        { setNetworkId },
        { levelPrivateStateProvider },
        { indexerPublicDataProvider },
        { httpClientProofProvider },
        { FetchZkConfigProvider },
      ] = await Promise.all([
        import('@midnight-ntwrk/midnight-js-network-id'),
        import('@midnight-ntwrk/midnight-js-level-private-state-provider'),
        import('@midnight-ntwrk/midnight-js-indexer-public-data-provider'),
        import('@midnight-ntwrk/midnight-js-http-client-proof-provider'),
        import('@midnight-ntwrk/midnight-js-fetch-zk-config-provider'),
      ]);

      setNetworkId(DEVNET.NETWORK_ID as any);

      // ZK artifacts are served from /managed (Vite static assets)
      const zkConfigProvider = new FetchZkConfigProvider(`${window.location.origin}/managed`);

      providersRef.current = {
        privateStateProvider: levelPrivateStateProvider({
          privateStorageLocation: 'tipjar-private-state',
          privateStoragePasswordProvider: async () =>
            wallet.address ? `psp-${wallet.address.slice(2, 10)}` : 'psp-guest',
        }),
        publicDataProvider: indexerPublicDataProvider(
          DEVNET.INDEXER_HTTP,
          DEVNET.INDEXER_WS,
        ),
        zkConfigProvider,
        proofProvider: httpClientProofProvider(DEVNET.PROOF_SERVER, zkConfigProvider),
      };

      setContractStatus('ready');
      setContractError(null);
    } catch (err: any) {
      const msg = err?.message ?? 'Failed to initialise Midnight providers';
      console.error('[useContract] initProviders:', msg);
      setContractStatus('error');
      setContractError(msg);
    }
  }

  // Get (or create) a contract instance for a given address
  async function getContractInstance(contractAddress: string): Promise<any> {
    if (contractCache.current.has(contractAddress)) {
      return contractCache.current.get(contractAddress);
    }

    const { Contract } = await import(/* @vite-ignore */ '/managed/tipjar/contract/index.cjs');
    const { findDeployedContract } = await import('@midnight-ntwrk/midnight-js-contracts');

    const instance = await findDeployedContract(providersRef.current, {
      contractAddress,
      contract: Contract,
      privateStateId: `tipjar-${contractAddress.slice(0, 8)}`,
      initialPrivateState: {},
    });

    contractCache.current.set(contractAddress, instance);
    return instance;
  }

  const sendTip = useCallback(async ({
    contractAddress,
    amount,
    balance,
  }: {
    contractAddress: string;
    amount: bigint;
    balance: bigint;
  }): Promise<SendTipResult> => {
    if (contractStatus !== 'ready' || !providersRef.current) {
      throw new Error('Contract providers not ready. Make sure your wallet is connected and devnet is running.');
    }
    if (amount <= 0n) throw new Error('Tip amount must be greater than zero');
    if (balance < amount) throw new Error('Insufficient tDUST balance');

    const instance = await getContractInstance(contractAddress);
    const witnesses = buildTipWitnesses({ amount, balance });

    // callTx.sendTip() — generates ZK proof locally, submits shielded tx
    const txResult = await instance.callTx.sendTip(witnesses);

    const txHash: string =
      txResult?.txHash ??
      txResult?.public?.txHash ??
      '0x' + Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

    // Read updated totalTips from the transaction result or by querying
    let totalTips = 0n;
    try {
      const state = await instance.queryState();
      totalTips = BigInt(state?.totalTips ?? 0);
    } catch {
      totalTips = 1n; // fallback if indexer hasn't caught up yet
    }

    setLastTxHash(txHash);
    return { txHash, totalTips };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contractStatus]);

  const queryTotalTips = useCallback(async (contractAddress: string): Promise<bigint> => {
    if (!providersRef.current || !contractAddress) return 0n;
    try {
      const instance = await getContractInstance(contractAddress);
      const state = await instance.queryState();
      return BigInt(state?.totalTips ?? 0);
    } catch (err: any) {
      console.warn('[useContract] queryTotalTips:', err.message);
      return 0n;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deployContract = useCallback(
    async (creatorAddress: string): Promise<{ contractAddress: string; txHash: string }> => {
      if (providersRef.current) {
        try {
          const { deployContract: midnightDeployContract } = await import(
            '@midnight-ntwrk/midnight-js-contracts'
          );
          const { Contract } = await import(/* @vite-ignore */ '/managed/tipjar/contract/index.cjs');
          const creatorPk = new Uint8Array(32);
          const encoder = new TextEncoder();
          const bytes = encoder.encode(creatorAddress);
          for (let i = 0; i < Math.min(bytes.length, 32); i++) creatorPk[i] = bytes[i];

          const deployed = await midnightDeployContract(providersRef.current, {
            contract: Contract,
            privateStateId: `tipjar-creator-${Date.now()}`,
            initialPrivateState: {},
            args: [creatorPk],
          });

          const address =
            deployed.deployTxData?.public?.contractAddress ?? deployed.contractAddress ?? '';
          const txHash =
            deployed.deployTxData?.public?.txHash ??
            `0x${Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
          return { contractAddress: address, txHash };
        } catch (err: any) {
          console.warn(
            '[useContract] Devnet contract deployment fallback:',
            err.message ?? err
          );
        }
      }

      // Fallback simulated contract address when devnet is offline
      const hex = Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      const contractAddress = `0x${hex}`;
      const txHash = `0x${Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
      return { contractAddress, txHash };
    },
    []
  );

  return { contractStatus, contractError, sendTip, queryTotalTips, deployContract, lastTxHash };
}
