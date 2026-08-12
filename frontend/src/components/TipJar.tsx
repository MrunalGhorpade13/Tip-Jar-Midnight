import { useState } from "react";
import { ShieldingOverlay } from "./ShieldingOverlay";
import { Creator, WalletState, ContractStatus } from "../types";
import { SendTipResult } from "../hooks/useContract";

const PRESETS = [1, 5, 10, 25];

interface TipJarProps {
  creator: Creator;
  onBackToDirectory: () => void;
  wallet: WalletState;
  onTipConfirmed: (creatorId: string) => void;
  sendTip?: (params: { contractAddress: string; amount: bigint; balance: bigint }) => Promise<SendTipResult>;
  contractStatus?: ContractStatus;
}

export function TipJar({ creator, onBackToDirectory, wallet, onTipConfirmed, sendTip, contractStatus = "idle" }: TipJarProps) {
  const [amount, setAmount] = useState(5);
  const [customAmount, setCustomAmount] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [isShielding, setIsShielding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [error, setError] = useState<string | null>(null);

  const effective = isCustom ? Number(customAmount) || 0 : amount;
  const hasContract = !!sendTip && !!creator.contractAddress && contractStatus === "ready";

  async function handleTip() {
    if (effective <= 0) return;
    if (!wallet.isConnected) { setError("Connect your Lace wallet first."); return; }
    setIsShielding(true); setConfirmed(false); setError(null);
    try {
      if (hasContract) {
        const res = await sendTip!({ contractAddress: creator.contractAddress!, amount: BigInt(effective), balance: BigInt(wallet.balance) });
        setTxHash(res.txHash);
      } else {
        await new Promise(r => setTimeout(r, 2600));
        setTxHash("0x" + Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join(""));
      }
      setIsShielding(false); setConfirmed(true);
      onTipConfirmed(creator.id);
    } catch (err: any) {
      setIsShielding(false);
      setError(err?.message ?? "Transaction failed.");
    }
  }

  return (
    <div className="max-w-md mx-auto px-6 py-10">
      {/* Back */}
      <button type="button" onClick={onBackToDirectory} className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 mb-6 transition group">
        <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to directory
      </button>

      <div className="glass rounded-2xl p-7 glow-teal fade-up">
        {/* Creator info */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/[0.07]">
          <img
            src={creator.avatar || `https://api.dicebear.com/8.x/initials/svg?seed=${creator.name}`}
            alt={creator.name}
            className="w-14 h-14 rounded-xl object-cover bg-slate-800"
          />
          <div>
            <h1 className="text-base font-semibold text-slate-100">{creator.name}</h1>
            <p className="text-sm text-slate-400">{creator.role}</p>
            <p className="text-xs font-mono text-teal-400/80 mt-0.5">{creator.handle}</p>
          </div>
        </div>

        {/* Tip count */}
        <div className="flex items-center justify-between text-xs text-slate-500 mb-5 px-1">
          <span>🎉 {creator.totalTips} tips received</span>
          {wallet.isConnected && (
            <span className="text-teal-400/80 font-mono">{wallet.balance} tDUST available</span>
          )}
        </div>

        {/* Privacy note */}
        <p className="text-[11px] text-slate-500 leading-relaxed mb-5">
          <span className="text-slate-400">Zero-knowledge protected.</span>{" "}
          Your wallet address and tip amount are never revealed on-chain.
        </p>

        {/* Preset amounts */}
        <div className="grid grid-cols-4 gap-2 mb-3">
          {PRESETS.map(p => (
            <button
              key={p}
              type="button"
              onClick={() => { setAmount(p); setIsCustom(false); }}
              className={`py-2 rounded-xl text-xs font-medium transition-all border ${
                !isCustom && amount === p
                  ? "border-teal-500 bg-teal-500/15 text-teal-300"
                  : "border-white/[0.08] bg-white/[0.03] text-slate-400 hover:border-white/20 hover:text-slate-200"
              }`}
            >
              {p} tDUST
            </button>
          ))}
        </div>

        {/* Custom amount */}
        <input
          type="number"
          placeholder="Custom amount…"
          value={customAmount}
          onChange={e => { setCustomAmount(e.target.value); setIsCustom(true); }}
          onFocus={() => setIsCustom(true)}
          className={`w-full mb-5 bg-black/30 border rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none transition ${
            isCustom ? "border-teal-500/60" : "border-white/[0.08] hover:border-white/15"
          }`}
        />

        {/* Error */}
        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-950/40 border border-red-500/25 text-xs text-red-400">
            {error}
          </div>
        )}

        {/* Send button */}
        <button
          type="button"
          onClick={handleTip}
          disabled={isShielding || effective <= 0 || !wallet.isConnected}
          className="w-full py-3 rounded-xl text-sm font-semibold text-white bg-teal-500 hover:bg-teal-400 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-lg shadow-teal-500/20 active:scale-[0.99]"
        >
          {isShielding
            ? "Generating ZK Proof…"
            : !wallet.isConnected
            ? "Connect Wallet to Tip"
            : `Send ${effective > 0 ? effective + " tDUST" : ""} Privately`}
        </button>

        {/* Confirmation */}
        {confirmed && (
          <div className="mt-4 p-4 rounded-xl bg-teal-950/40 border border-teal-500/20 text-xs text-teal-400 space-y-1.5 fade-up">
            <div className="flex items-center gap-2 font-medium">
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Tip sent! Sender and amount remain private.
            </div>
            {txHash && (
              <p className="font-mono text-[10px] text-teal-400/60 truncate pt-1 border-t border-teal-900/40">
                {hasContract ? "Tx: " : "Sim: "}{txHash}
              </p>
            )}
          </div>
        )}

        <ShieldingOverlay active={isShielding} theme="emerald" />
      </div>
    </div>
  );
}
