import { useState, useCallback } from "react";
import { Header } from "./components/Header";
import { CreatorDirectory } from "./components/CreatorDirectory";
import { TipJar } from "./components/TipJar";
import { TDustInfoModal } from "./components/TDustInfoModal";
import { RegisterCreatorModal } from "./components/RegisterCreatorModal";
import { Creator } from "./types";
import { useWallet } from "./hooks/useWallet";
import { useContract } from "./hooks/useContract";

export function App() {
  const [creators, setCreators] = useState<Creator[]>(() => {
    const saved = localStorage.getItem("tipjar_creators_v2");
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedCreatorId, setSelectedCreatorId] = useState<string | null>(null);
  const [isTDustOpen, setIsTDustOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  const { wallet, isLaceInstalled, isConnecting, connect, disconnect, refreshBalance } = useWallet();
  const { sendTip, queryTotalTips, deployContract, contractStatus } = useContract(wallet);

  function saveCreators(next: Creator[]) {
    setCreators(next);
    localStorage.setItem("tipjar_creators_v2", JSON.stringify(next));
  }

  async function handleRegisterCreator(
    newCreator: Omit<Creator, "id" | "totalTips">,
    deployOnChain?: boolean
  ) {
    let contractAddress = "";
    if (deployOnChain) {
      try {
        const res = await deployContract(newCreator.address);
        contractAddress = res.contractAddress;
      } catch {
        // fallback — UI still registers the creator
      }
    }
    const created: Creator = { ...newCreator, id: Date.now().toString(), contractAddress, totalTips: 0 };
    saveCreators([created, ...creators]);
  }

  const syncTips = useCallback((creatorId: string, tips: number) => {
    setCreators(prev => prev.map(c => c.id === creatorId ? { ...c, totalTips: tips } : c));
  }, []);

  async function handleTipConfirmed(creatorId: string) {
    setCreators(prev => prev.map(c => c.id === creatorId ? { ...c, totalTips: c.totalTips + 1 } : c));
    await refreshBalance();
    const creator = creators.find(c => c.id === creatorId);
    if (creator?.contractAddress) {
      try {
        const tips = await queryTotalTips(creator.contractAddress);
        syncTips(creatorId, Number(tips));
      } catch {}
    }
  }

  const activeCreator = creators.find(c => c.id === selectedCreatorId);

  return (
    <div className="min-h-screen flex flex-col bg-[#08090f] text-slate-200">
      {/* Ambient background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/3 w-[600px] h-[600px] rounded-full bg-teal-600/5 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-violet-600/5 blur-[120px]" />
      </div>

      <Header
        wallet={{ ...wallet, isConnecting }}
        onConnectWallet={() => wallet.isConnected ? disconnect() : connect()}
        onOpenTDustInfo={() => setIsTDustOpen(true)}
        onOpenRegisterModal={() => setIsRegisterOpen(true)}
        onGoHome={() => setSelectedCreatorId(null)}
        isLaceInstalled={isLaceInstalled}
      />

      <main className="flex-1 relative z-10">
        {activeCreator ? (
          <TipJar
            creator={activeCreator}
            onBackToDirectory={() => setSelectedCreatorId(null)}
            wallet={wallet}
            onTipConfirmed={handleTipConfirmed}
            sendTip={sendTip}
            contractStatus={contractStatus}
          />
        ) : (
          <CreatorDirectory
            creators={creators}
            onSelectCreator={c => setSelectedCreatorId(c.id)}
            onOpenRegisterModal={() => setIsRegisterOpen(true)}
          />
        )}
      </main>

      <footer className="relative z-10 border-t border-white/5 py-5 px-6 text-center">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>Private Tip Jar — Built on Midnight Blockchain</span>
          <div className="flex items-center gap-5">
            <button onClick={() => setIsTDustOpen(true)} className="hover:text-slate-300 transition">What is tDUST?</button>
            <a href="https://faucet.testnet.midnight.network/" target="_blank" rel="noreferrer" className="hover:text-slate-300 transition">Midnight Faucet ↗</a>
          </div>
        </div>
      </footer>

      <TDustInfoModal isOpen={isTDustOpen} onClose={() => setIsTDustOpen(false)} />
      <RegisterCreatorModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onRegister={handleRegisterCreator}
      />
    </div>
  );
}

export default App;
