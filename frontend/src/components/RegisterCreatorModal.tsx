import { useState } from "react";
import { Creator } from "../types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onRegister: (creator: Omit<Creator, "id" | "totalTips">, deployOnChain?: boolean) => Promise<void> | void;
}

const CATEGORIES = ["Developer", "Researcher", "Educator", "Podcaster", "Other"] as const;

export function RegisterCreatorModal({ isOpen, onClose, onRegister }: Props) {
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [address, setAddress] = useState("");
  const [category, setCategory] = useState<Creator["category"]>("Developer");
  const [deploying, setDeploying] = useState(false);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !handle || !address) return;
    setDeploying(true);
    try {
      await onRegister({
        name: name.trim(),
        handle: handle.startsWith("@") ? handle.trim() : `@${handle.trim()}`,
        role: role.trim() || "Creator",
        bio: bio.trim() || "Building in public on Midnight.",
        avatar: avatar.trim() || "",
        address: address.trim(),
        contractAddress: "",
        category,
      }, true);
    } finally {
      setDeploying(false);
    }
    setName(""); setHandle(""); setRole(""); setBio(""); setAvatar(""); setAddress("");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative w-full max-w-md glass rounded-2xl p-7 shadow-2xl max-h-[90vh] overflow-y-auto fade-up">
        {/* Close */}
        <button type="button" onClick={onClose} className="absolute top-5 right-5 text-slate-500 hover:text-slate-200 transition">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <h2 className="text-lg font-semibold text-slate-100 mb-1">Register as a Creator</h2>
        <p className="text-xs text-slate-500 mb-6">Your profile will appear in the creator directory so supporters can tip you privately.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Full Name *">
            <input required value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Satoshi Nakamoto" className={input} />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Handle *">
              <input required value={handle} onChange={e => setHandle(e.target.value)} placeholder="@yourhandle" className={input} />
            </Field>
            <Field label="Category">
              <select value={category} onChange={e => setCategory(e.target.value as Creator["category"])} className={input}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
          </div>

          <Field label="Role / Title">
            <input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. ZK Developer" className={input} />
          </Field>

          <Field label="Midnight Wallet Address *">
            <input required value={address} onChange={e => setAddress(e.target.value)} placeholder="0x…" className={`${input} font-mono text-xs`} />
          </Field>

          <Field label="Short Bio">
            <textarea rows={2} value={bio} onChange={e => setBio(e.target.value)} placeholder="What are you building?" className={input} />
          </Field>

          <Field label="Avatar URL (optional)">
            <input type="url" value={avatar} onChange={e => setAvatar(e.target.value)} placeholder="https://…" className={input} />
          </Field>

          <div className="pt-2 flex gap-3 justify-end">
            <button type="button" onClick={onClose} className="text-xs text-slate-500 hover:text-slate-300 px-4 py-2 transition">
              Cancel
            </button>
            <button
              type="submit"
              disabled={deploying}
              className="text-xs font-semibold px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-white transition shadow-lg shadow-teal-500/20 disabled:opacity-50"
            >
              {deploying ? "Registering…" : "Create Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-400 mb-1.5">{label}</label>
      {children}
    </div>
  );
}

const input = "w-full bg-black/30 border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-teal-500/50 transition";
