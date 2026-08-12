/**
 * useWallet.ts — Lace Wallet connector hook for Midnight dApps
 *
 * Midnight's Lace wallet exposes itself on window.midnight.mnLace
 * (the Midnight edition of the Lace browser extension).
 *
 * Phase 2: real Lace wallet detector + connector.
 * Phase 3: will return live tDUST balance from the wallet's state stream.
 *
 * Usage:
 *   const { wallet, connect, disconnect, isLaceInstalled } = useWallet();
 */

import { useState, useEffect, useCallback } from 'react';
import { WalletState } from '../types';

// ─── Lace Wallet API surface (Midnight extension) ────────────────────────────
// The Midnight Lace extension injects `window.midnight.mnLace`.
// Full type definitions will be available from @midnight-ntwrk/wallet-sdk in Phase 3.

interface LaceAPI {
  /** Request wallet connection permission */
  enable(): Promise<LaceEnabledAPI>;
  /** Check if the wallet is already connected */
  isEnabled(): Promise<boolean>;
  apiVersion: string;
  name: string;
  icon: string;
}

interface LaceEnabledAPI {
  /** Get the wallet's shielded address */
  getAddress(): Promise<string>;
  /** Get the current tDUST balance (in base units, as a string to handle bigint) */
  getBalance(): Promise<string>;
  /** Get the network identifier */
  getNetworkId(): Promise<string>;
}

function getLaceAPI(): LaceAPI | null {
  try {
    // Midnight Lace injects at window.midnight.mnLace
    const mid = (window as any).midnight;
    return mid?.mnLace ?? null;
  } catch {
    return null;
  }
}

// ─── Human-readable network names ────────────────────────────────────────────
const NETWORK_NAMES: Record<string, string> = {
  undeployed: 'Local Devnet',
  preprod: 'Midnight Preprod',
  preview: 'Midnight Preview',
  mainnet: 'Midnight Mainnet',
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseWalletReturn {
  wallet: WalletState;
  isLaceInstalled: boolean;
  isConnecting: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  /** Refreshes tDUST balance from the wallet (call after a tip is sent) */
  refreshBalance: () => Promise<void>;
  /** The raw Lace enabled API, available after connecting */
  laceApi: LaceEnabledAPI | null;
}

export function useWallet(): UseWalletReturn {
  const [wallet, setWallet] = useState<WalletState>({
    isConnected: false,
    address: null,
    balance: 0,
    network: 'Midnight Testnet',
  });
  const [isLaceInstalled, setIsLaceInstalled] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [laceApi, setLaceApi] = useState<LaceEnabledAPI | null>(null);

  // Detect Lace on mount (the extension may inject after page load)
  useEffect(() => {
    function detectLace() {
      const api = getLaceAPI();
      setIsLaceInstalled(api !== null);
    }
    detectLace();
    // Re-check after a short delay (extension may inject async)
    const timer = setTimeout(detectLace, 800);
    return () => clearTimeout(timer);
  }, []);

  // Auto-reconnect if wallet was previously connected this session
  useEffect(() => {
    const api = getLaceAPI();
    if (!api) return;
    api.isEnabled().then(async (enabled) => {
      if (enabled) {
        await _connectWithApi(api);
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function _connectWithApi(api: LaceAPI) {
    const enabled = await api.enable();
    const [address, rawBalance, networkId] = await Promise.all([
      enabled.getAddress(),
      enabled.getBalance(),
      enabled.getNetworkId(),
    ]);
    const balance = Math.floor(Number(rawBalance) / 1_000_000); // micro → tDUST display
    setLaceApi(enabled);
    setWallet({
      isConnected: true,
      address,
      balance,
      network: NETWORK_NAMES[networkId] ?? networkId,
    });
  }

  const connect = useCallback(async () => {
    const api = getLaceAPI();
    if (!api) {
      // Lace not installed — open install page
      window.open(
        'https://www.lace.io/?utm_source=tipjar&utm_campaign=midnight',
        '_blank',
        'noreferrer',
      );
      return;
    }
    setIsConnecting(true);
    try {
      await _connectWithApi(api);
    } catch (err: any) {
      console.error('[useWallet] connect failed:', err.message ?? err);
    } finally {
      setIsConnecting(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const disconnect = useCallback(() => {
    setLaceApi(null);
    setWallet({ isConnected: false, address: null, balance: 0, network: 'Midnight Testnet' });
  }, []);

  const refreshBalance = useCallback(async () => {
    if (!laceApi) return;
    try {
      const rawBalance = await laceApi.getBalance();
      const balance = Math.floor(Number(rawBalance) / 1_000_000);
      setWallet((prev) => ({ ...prev, balance }));
    } catch (err: any) {
      console.warn('[useWallet] refreshBalance failed:', err.message ?? err);
    }
  }, [laceApi]);

  return { wallet, isLaceInstalled, isConnecting, connect, disconnect, refreshBalance, laceApi };
}
