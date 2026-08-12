/**
 * useLiveTips.ts — Live totalTips poller for a creator's tip jar contract
 *
 * Polls the public Midnight indexer every `intervalMs` milliseconds to get
 * the latest totalTips counter from the ledger. This gives the UI live
 * on-chain data without requiring a real-time WebSocket subscription.
 *
 * Falls back gracefully to the local (optimistic) count if the contract
 * address is not set or the indexer is unreachable.
 *
 * Phase 3: polling via queryTotalTips from useContract.
 * Phase 4 (stretch): replace with a GraphQL subscription for push updates.
 *
 * Usage:
 *   const { liveTips, isLive } = useLiveTips({ contractAddress, queryTotalTips, fallback });
 */

import { useState, useEffect, useRef, useCallback } from 'react';

export interface UseLiveTipsOptions {
  /** The on-chain contract address to query. Empty string → disabled. */
  contractAddress: string | undefined;
  /** queryTotalTips function from useContract */
  queryTotalTips: (address: string) => Promise<bigint>;
  /** Local fallback count shown while polling hasn't succeeded yet */
  fallback?: number;
  /** Polling interval in ms (default: 10_000) */
  intervalMs?: number;
}

export interface UseLiveTipsReturn {
  /** The latest totalTips count (on-chain if available, otherwise fallback) */
  liveTips: number;
  /** True once at least one successful ledger query has returned */
  isLive: boolean;
  /** Manually trigger a refresh outside of the poll cycle */
  refresh: () => void;
}

export function useLiveTips({
  contractAddress,
  queryTotalTips,
  fallback = 0,
  intervalMs = 10_000,
}: UseLiveTipsOptions): UseLiveTipsReturn {
  const [liveTips, setLiveTips] = useState<number>(fallback);
  const [isLive, setIsLive] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchTips = useCallback(async () => {
    if (!contractAddress) return;
    try {
      const onChain = await queryTotalTips(contractAddress);
      setLiveTips(Number(onChain));
      setIsLive(true);
    } catch {
      // Silently ignore — keep showing last known value
    }
  }, [contractAddress, queryTotalTips]);

  // Sync fallback into local state when it changes externally (optimistic updates)
  useEffect(() => {
    if (!isLive) {
      setLiveTips(fallback);
    }
  }, [fallback, isLive]);

  // Start / stop polling based on whether we have a contract address
  useEffect(() => {
    if (!contractAddress) {
      setIsLive(false);
      return;
    }
    // Immediate first fetch
    fetchTips();
    timerRef.current = setInterval(fetchTips, intervalMs);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [contractAddress, intervalMs, fetchTips]);

  return { liveTips, isLive, refresh: fetchTips };
}
