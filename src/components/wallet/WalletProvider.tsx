"use client";

import React, { useMemo } from "react";
import {
  ConnectionProvider,
  WalletProvider as SolanaWalletProvider,
} from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { clusterApiUrl } from "@solana/web3.js";
import { SOLANA_CLUSTER, SOLANA_RPC_URL } from "@/lib/env";
import "@solana/wallet-adapter-react-ui/styles.css";

/**
 * Solana connection + wallet context. Phantom, Solflare, Backpack and other
 * Wallet-Standard wallets are auto-detected, so no adapter list is required.
 */
export function WalletProvider({ children }: { children: React.ReactNode }) {
  const endpoint = useMemo(
    () => SOLANA_RPC_URL || clusterApiUrl(SOLANA_CLUSTER),
    [],
  );

  return (
    <ConnectionProvider endpoint={endpoint}>
      <SolanaWalletProvider wallets={[]} autoConnect>
        <WalletModalProvider>{children}</WalletModalProvider>
      </SolanaWalletProvider>
    </ConnectionProvider>
  );
}
