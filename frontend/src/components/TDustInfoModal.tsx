import { Creator } from "../types";

interface TDustInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TDustInfoModal({ isOpen, onClose }: TDustInfoModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-md glass rounded-2xl p-7 shadow-2xl fade-up">
        <button type="button" onClick={onClose} className="absolute top-5 right-5 text-slate-500 hover:text-slate-200 transition">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/25 flex items-center justify-center text-lg">
            ◈
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-100">What is tDUST?</h2>
            <p className="text-xs text-slate-500">Midnight Testnet Token</p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-slate-400 leading-relaxed">
          <p>
            <span className="text-slate-200 font-medium">tDUST</span> is the native token on the Midnight testnet used to pay for shielded smart contract transactions.
          </p>

          <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-2">
            <p className="text-xs font-medium text-slate-300">How ZK tipping works</p>
            <ul className="text-xs space-y-1.5 text-slate-500">
              <li>→ Your balance and tip amount stay on your device</li>
              <li>→ A ZK proof confirms you have sufficient funds</li>
              <li>→ Only the proof is published — no sender or amount on-chain</li>
            </ul>
          </div>

          <a
            href="https://faucet.testnet.midnight.network/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between w-full px-4 py-3 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-300 hover:bg-teal-500/15 transition text-xs font-medium"
          >
            <span>Get free tDUST from the Midnight Faucet</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>

        <div className="mt-6 flex justify-end">
          <button type="button" onClick={onClose} className="text-xs font-semibold px-5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-white transition">
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
