import { useState } from "react";
import { Creator } from "../types";

interface CreatorDirectoryProps {
  creators: Creator[];
  onSelectCreator: (c: Creator) => void;
  onOpenRegisterModal: () => void;
}

export function CreatorDirectory({
  creators,
  onSelectCreator,
  onOpenRegisterModal,
}: CreatorDirectoryProps) {
  const [search, setSearch] = useState("");

  const filtered = creators.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.handle.toLowerCase().includes(search.toLowerCase()) ||
    c.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      {/* Page heading */}
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-slate-100 mb-3 tracking-tight">
          Creator Directory
        </h1>
        <p className="text-slate-400 text-sm max-w-md mx-auto">
          Send a private, shielded tip to any creator — your wallet address and amount stay completely hidden.
        </p>
      </div>

      {/* Search + action bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <input
          type="text"
          placeholder="Search creators…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-500/50 transition"
        />
        <button
          type="button"
          onClick={onOpenRegisterModal}
          className="shrink-0 text-sm font-semibold px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-white transition shadow-lg shadow-teal-500/20"
        >
          + Register as Creator
        </button>
      </div>

      {/* Creator grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-24 space-y-3">
          <div className="text-5xl mb-4">🫙</div>
          <p className="text-slate-300 font-medium">
            {search ? "No creators match your search." : "No creators registered yet."}
          </p>
          <p className="text-slate-500 text-sm">
            {!search && "Be the first — click "+ Register as Creator" above."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(creator => (
            <CreatorCard
              key={creator.id}
              creator={creator}
              onSelect={() => onSelectCreator(creator)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function CreatorCard({ creator, onSelect }: { creator: Creator; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="group text-left w-full glass rounded-2xl p-5 hover:border-teal-500/20 hover:bg-white/[0.045] transition-all duration-200 fade-up"
    >
      <div className="flex items-start gap-4 mb-4">
        <img
          src={creator.avatar || `https://api.dicebear.com/8.x/initials/svg?seed=${creator.name}`}
          alt={creator.name}
          className="w-12 h-12 rounded-xl object-cover bg-slate-800 shrink-0"
        />
        <div className="min-w-0">
          <p className="font-semibold text-slate-100 text-sm truncate">{creator.name}</p>
          <p className="text-xs text-teal-400/80 font-mono truncate">{creator.handle}</p>
        </div>
      </div>

      <p className="text-xs text-slate-400 mb-1 font-medium">{creator.role}</p>
      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{creator.bio}</p>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-[11px] text-slate-500">{creator.totalTips} tips</span>
        <span className="text-[11px] font-semibold text-teal-400 group-hover:translate-x-0.5 transition-transform">
          Send tip →
        </span>
      </div>
    </button>
  );
}
