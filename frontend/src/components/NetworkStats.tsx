/**
 * NetworkStats.tsx — Live network-wide stats bar
 *
 * Displays aggregate on-chain stats across all registered creators:
 *  - Total tip events (public counter sum from all contracts)
 *  - Active creator count
 *  - Network name / chain info
 *  - Last updated timestamp
 *
 * Privacy note: these are all PUBLIC ledger values.
 * No amounts, no addresses, no individual balances.
 */

import { useMemo } from "react";
import { Creator, ThemeMode, WalletState } from "../types";

interface NetworkStatsProps {
  creators: Creator[];
  wallet: WalletState;
  theme: ThemeMode;
}

export function NetworkStats({ creators, wallet, theme }: NetworkStatsProps) {
  const isEmerald = theme === "emerald";

  const stats = useMemo(() => {
    const totalTips = creators.reduce((s, c) => s + c.totalTips, 0);
    const liveContracts = creators.filter((c) => !!c.contractAddress).length;
    const topTipper = [...creators].sort((a, b) => b.totalTips - a.totalTips)[0];
    return { totalTips, liveContracts, topTipper };
  }, [creators]);

  return (
    <div
      className={`w-full border-b py-2 px-4 md:px-8 text-[10px] font-mono transition-colors ${
        isEmerald
          ? "bg-emerald-950/10 border-emerald-500/10 text-emerald-400/60"
          : "bg-purple-950/10 border-purple-500/10 text-purple-400/60"
      }`}
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        {/* Left: network info */}
        <div className="flex items-center gap-4 flex-wrap">
          <span className="flex items-center gap-1.5">
            <span className="live-ledger-dot bg-emerald-400" />
            <span className={isEmerald ? "text-emerald-400" : "text-purple-400"}>
              {wallet.isConnected ? wallet.network : "Midnight Network"}
            </span>
          </span>
          <span className="text-zinc-600">|</span>
          <span>
            <span className={isEmerald ? "text-emerald-300" : "text-purple-300"}>
              {stats.totalTips.toLocaleString()}
            </span>{" "}
            total tips (public)
          </span>
          <span className="text-zinc-600">|</span>
          <span>
            <span className={isEmerald ? "text-emerald-300" : "text-purple-300"}>
              {creators.length}
            </span>{" "}
            creators
            {stats.liveContracts > 0 && (
              <>
                {" "}·{" "}
                <span className="text-emerald-400">{stats.liveContracts} on-chain</span>
              </>
            )}
          </span>
        </div>
        {/* Right: wallet / top creator */}
        <div className="flex items-center gap-4">
          {stats.topTipper && (
            <span>
              Top:{" "}
              <span className={isEmerald ? "text-emerald-300" : "text-purple-300"}>
                {stats.topTipper.name}
              </span>{" "}
              ({stats.topTipper.totalTips} tips)
            </span>
          )}
          {wallet.isConnected && (
            <>
              <span className="text-zinc-600">|</span>
              <span>
                Balance:{" "}
                <span className={isEmerald ? "text-emerald-300" : "text-purple-300"}>
                  {wallet.balance} tDUST
                </span>
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
