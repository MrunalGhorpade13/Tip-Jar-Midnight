/**
 * Leaderboard.tsx — Multi-Creator Privacy Leaderboard
 *
 * Ranks creators by their on-chain totalTips counter.
 * Privacy note: we show only the tip COUNT (a public ledger value),
 * NOT individual amounts or sender identities — those stay shielded.
 *
 * Features:
 *  - Animated rank badges (🥇 🥈 🥉 + numbered)
 *  - Shimmer highlight for #1 creator
 *  - Category breakdown bar chart (pure CSS)
 *  - Click-through to individual tip jar
 *  - Live pulse dot on creators with a real contract address
 */

import { useMemo } from "react";
import { Creator, ThemeMode } from "../types";

interface LeaderboardProps {
  creators: Creator[];
  onSelectCreator: (creator: Creator) => void;
  theme: ThemeMode;
}

function RankBadge({ rank, isEmerald }: { rank: number; isEmerald: boolean }) {
  if (rank === 1)
    return (
      <div className="flex flex-col items-center gap-1 shrink-0">
        <span className="text-2xl">🥇</span>
        <span className="text-[10px] font-bold text-amber-300">#1</span>
      </div>
    );
  if (rank === 2)
    return (
      <div className="flex flex-col items-center gap-1 shrink-0">
        <span className="text-xl">🥈</span>
        <span className="text-[10px] font-bold text-zinc-300">#2</span>
      </div>
    );
  if (rank === 3)
    return (
      <div className="flex flex-col items-center gap-1 shrink-0">
        <span className="text-xl">🥉</span>
        <span className="text-[10px] font-bold text-amber-600">#3</span>
      </div>
    );
  return (
    <div
      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border shrink-0 ${
        isEmerald
          ? "bg-emerald-950/60 border-emerald-500/20 text-emerald-400"
          : "bg-purple-950/60 border-purple-500/20 text-purple-400"
      }`}
    >
      {rank}
    </div>
  );
}

function CategoryBreakdown({ creators, isEmerald }: { creators: Creator[]; isEmerald: boolean }) {
  const cats = useMemo(() => {
    const counts: Record<string, number> = {};
    creators.forEach((c) => {
      counts[c.category] = (counts[c.category] ?? 0) + c.totalTips;
    });
    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(counts)
      .map(([name, tips]) => ({ name, tips, pct: Math.round((tips / total) * 100) }))
      .sort((a, b) => b.tips - a.tips);
  }, [creators]);

  const COLOR_MAP: Record<string, string> = {
    Educator: isEmerald ? "bg-emerald-500" : "bg-purple-500",
    Researcher: isEmerald ? "bg-teal-500" : "bg-indigo-500",
    Developer: isEmerald ? "bg-cyan-500" : "bg-violet-500",
    Podcaster: isEmerald ? "bg-green-500" : "bg-fuchsia-500",
    Other: "bg-zinc-500",
  };

  return (
    <div className="rounded-2xl bg-black/30 border border-white/5 p-4 mb-8">
      <p className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider mb-3">
        Tips by category (public count only — amounts stay private)
      </p>
      {/* Stacked bar */}
      <div className="flex h-2.5 rounded-full overflow-hidden gap-px mb-3">
        {cats.map(({ name, pct }) => (
          <div
            key={name}
            style={{ width: `${pct}%` }}
            className={`${COLOR_MAP[name] ?? "bg-zinc-500"} transition-all duration-700`}
            title={`${name}: ${pct}%`}
          />
        ))}
      </div>
      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        {cats.map(({ name, tips, pct }) => (
          <div key={name} className="flex items-center gap-1.5 text-[10px] text-zinc-400">
            <div className={`w-2 h-2 rounded-sm ${COLOR_MAP[name] ?? "bg-zinc-500"}`} />
            <span>{name}</span>
            <span className="text-zinc-500">({tips} tips · {pct}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Leaderboard({ creators, onSelectCreator, theme }: LeaderboardProps) {
  const isEmerald = theme === "emerald";

  const ranked = useMemo(
    () => [...creators].sort((a, b) => b.totalTips - a.totalTips),
    [creators]
  );

  const topCreator = ranked[0];
  const totalTipsAll = ranked.reduce((s, c) => s + c.totalTips, 0);

  return (
    <div className="w-full max-w-3xl mx-auto px-4 md:px-8 py-8">
      {/* Header */}
      <div className="text-center mb-10 space-y-2">
        <div
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono border ${
            isEmerald
              ? "bg-emerald-950/60 border-emerald-500/30 text-emerald-300"
              : "bg-purple-950/60 border-purple-500/30 text-purple-300"
          }`}
        >
          <span className="live-ledger-dot bg-emerald-400" />
          Live On-Chain Leaderboard
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-zinc-100 tracking-tight">
          Top Supported{" "}
          <span className={isEmerald ? "gradient-text-emerald" : "gradient-text-purple"}>
            Creators
          </span>
        </h2>
        <p className="text-xs text-zinc-400">
          Ranked by public tip count. Individual amounts &amp; senders are shielded by ZK proofs.
        </p>
      </div>

      {/* Network-wide summary */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { label: "Total Tips", value: totalTipsAll.toLocaleString(), icon: "🎉" },
          { label: "Creators", value: ranked.length, icon: "👤" },
          {
            label: "Top Creator",
            value: topCreator?.name.split(" ")[0] ?? "—",
            icon: "🏆",
          },
        ].map(({ label, value, icon }) => (
          <div
            key={label}
            className={`rounded-2xl p-3 text-center border ${
              isEmerald
                ? "bg-slate-900/60 border-slate-800"
                : "bg-zinc-900/60 border-zinc-800"
            }`}
          >
            <div className="text-xl mb-1">{icon}</div>
            <div className="text-sm font-bold text-zinc-100">{value}</div>
            <div className="text-[10px] text-zinc-500">{label}</div>
          </div>
        ))}
      </div>

      {/* Category breakdown bar */}
      <CategoryBreakdown creators={ranked} isEmerald={isEmerald} />

      {/* Ranked list */}
      <div className="space-y-3">
        {ranked.map((creator, i) => {
          const rank = i + 1;
          const pct = totalTipsAll ? Math.round((creator.totalTips / totalTipsAll) * 100) : 0;
          const isTop = rank === 1;
          const hasLiveContract = !!creator.contractAddress;

          return (
            <div
              key={creator.id}
              className={`group relative rounded-2xl p-4 border transition-all duration-300 cursor-pointer ${
                isTop
                  ? isEmerald
                    ? "bg-amber-950/20 border-amber-500/30 hover:border-amber-400/50 shadow-[0_0_30px_rgba(251,191,36,0.08)]"
                    : "bg-amber-950/20 border-amber-500/30 hover:border-amber-400/50 shadow-[0_0_30px_rgba(251,191,36,0.08)]"
                  : isEmerald
                  ? "bg-slate-900/60 border-slate-800 hover:border-emerald-500/30 hover:bg-slate-900/80"
                  : "bg-zinc-900/60 border-zinc-800 hover:border-purple-500/30 hover:bg-zinc-900/80"
              }`}
              onClick={() => onSelectCreator(creator)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && onSelectCreator(creator)}
              aria-label={`Tip ${creator.name} — rank #${rank}`}
            >
              <div className="flex items-center gap-4">
                {/* Rank badge */}
                <RankBadge rank={rank} isEmerald={isEmerald} />

                {/* Avatar */}
                <div className="relative shrink-0">
                  <img
                    src={creator.avatar}
                    alt={creator.name}
                    className={`w-11 h-11 rounded-xl object-cover ring-2 transition ${
                      isTop
                        ? "ring-amber-400/50"
                        : isEmerald
                        ? "ring-emerald-500/20 group-hover:ring-emerald-500/40"
                        : "ring-purple-500/20 group-hover:ring-purple-500/40"
                    }`}
                  />
                  {hasLiveContract && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-zinc-900 live-ledger-dot" title="Live on-chain contract" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <span className="text-sm font-semibold text-zinc-100 truncate">
                      {creator.name}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-md border ${
                      isEmerald
                        ? "bg-emerald-950/60 border-emerald-500/20 text-emerald-400"
                        : "bg-purple-950/60 border-purple-500/20 text-purple-400"
                    }`}>
                      {creator.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 font-mono truncate">{creator.handle}</p>

                  {/* Progress bar */}
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          isTop
                            ? "bg-gradient-to-r from-amber-400 to-amber-300"
                            : isEmerald
                            ? "bg-gradient-to-r from-emerald-600 to-teal-500"
                            : "bg-gradient-to-r from-purple-600 to-indigo-500"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-zinc-500 font-mono shrink-0">{pct}%</span>
                  </div>
                </div>

                {/* Tip count */}
                <div className="text-right shrink-0">
                  <div className={`text-lg font-bold ${
                    isTop ? "text-amber-300" : isEmerald ? "text-emerald-300" : "text-purple-300"
                  }`}>
                    {creator.totalTips.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-zinc-500">tips</div>
                </div>

                {/* Arrow */}
                <svg
                  className="w-4 h-4 text-zinc-600 group-hover:text-zinc-300 transition shrink-0"
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer note */}
      <p className="text-center text-[10px] text-zinc-600 mt-6 font-mono">
        🛡️ All tip amounts &amp; sender addresses are shielded by Midnight ZK proofs — only the count is public.
      </p>
    </div>
  );
}
