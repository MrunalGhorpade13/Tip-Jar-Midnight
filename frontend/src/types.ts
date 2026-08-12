export type ThemeMode = "emerald" | "purple";
export type ContractStatus = "idle" | "initialising" | "ready" | "error";

export interface Creator {
  id: string;
  name: string;
  handle: string;
  role: string;
  bio: string;
  avatar: string;
  address: string;
  /** Deployed tipjar contract address on Midnight (empty = not yet deployed) */
  contractAddress?: string;
  totalTips: number;
  category: "Developer" | "Researcher" | "Educator" | "Podcaster" | "Other";
}

export interface WalletState {
  isConnected: boolean;
  address: string | null;
  balance: number;
  network: string;
  /** True while wallet connection is in progress */
  isConnecting?: boolean;
}

