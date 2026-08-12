import { WalletState } from "../types";

interface HeaderProps {
  wallet: WalletState & { isConnecting: boolean };
  onConnectWallet: () => void;
  onOpenTDustInfo: () => void;
  onOpenRegisterModal: () => void;
  onGoHome: () => void;
  isLaceInstalled: boolean;
}

export function Header({ wallet, onConnectWallet, onOpenTDustInfo, onOpenRegisterModal, onGoHome, isLaceInstalled }: HeaderProps) {
  const short = wallet.address
    ? `${wallet.address.slice(0, 6)}…${wallet.address.slice(-4)}`
    : null;

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] backdrop-blur-xl" style={{ background: "rgba(8,9,15,0.9)" }}>
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <button type="button" onClick={onGoHome} className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold shadow-lg" style={{ background: "linear-gradient(135deg, #14b8a6, #7c3aed)" }}>
            ⬡
          </div>
          <span className="font-semibold text-sm text-slate-100 tracking-tight">Private Tip Jar</span>
        </button>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenTDustInfo}
            className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 px-3 py-1.5 rounded-lg hover:bg-white/5 transition"
          >
            <span style={{ color: "#14b8a6" }}>◈</span> tDUST
          </button>

          <button
            type="button"
            onClick={onOpenRegisterModal}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border text-slate-300 transition"
            style={{ borderColor: "rgba(255,255,255,0.1)" }}
          >
            + Register
          </button>

          <button
            type="button"
            onClick={onConnectWallet}
            className="text-xs font-semibold px-4 py-1.5 rounded-lg transition"
            style={wallet.isConnected
              ? { background: "rgba(20,184,166,0.1)", color: "#5eead4", border: "1px solid rgba(20,184,166,0.25)" }
              : { background: "#14b8a6", color: "white", boxShadow: "0 4px 14px rgba(20,184,166,0.25)" }}
          >
            {wallet.isConnecting
              ? "Connecting…"
              : wallet.isConnected && short
              ? short
              : !isLaceInstalled
              ? "Install Lace"
              : "Connect Wallet"}
          </button>

          {wallet.isConnected && (
            <span className="hidden sm:block text-xs text-slate-500 font-mono">{wallet.balance} tDUST</span>
          )}
        </div>
      </div>
    </header>
  );
}
