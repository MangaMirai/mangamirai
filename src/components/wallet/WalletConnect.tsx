"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { toast } from "sonner";
import { IconWallet } from "@/components/ui/Icons";
import { useAuth } from "@/lib/supabase/provider";
import { saveWalletAddress, disconnectWallet } from "@/lib/actions/profile";

/**
 * Wallet & Token status panel. Connects a Solana wallet (Phantom, Solflare, …),
 * persists the address to the profile on confirm, and shows honest status:
 * token participation is "coming soon" and no balance/holder status is faked.
 */
export function WalletConnect() {
  const { profile, refresh, configured } = useAuth();
  const { publicKey, connected, disconnect, connecting } = useWallet();
  const { setVisible } = useWalletModal();
  const [saving, setSaving] = useState(false);
  const savedAddress = profile?.wallet_address ?? null;

  // Persist a freshly connected wallet to the profile.
  useEffect(() => {
    const addr = publicKey?.toBase58();
    if (!connected || !addr || !configured) return;
    if (addr === savedAddress) return;
    (async () => {
      setSaving(true);
      const res = await saveWalletAddress(addr);
      setSaving(false);
      if (res.error) toast.error(res.error);
      else {
        toast.success("Wallet linked to your profile.");
        await refresh();
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected, publicKey, savedAddress, configured]);

  const onDisconnect = async () => {
    await disconnect().catch(() => {});
    const res = await disconnectWallet();
    if (res.error) toast.error(res.error);
    else {
      toast.success("Wallet disconnected.");
      await refresh();
    }
  };

  const shortAddr = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;
  const activeAddr = publicKey?.toBase58() ?? savedAddress;
  const isLinked = !!savedAddress;

  return (
    <div className="border border-foreground bg-card p-5">
      <span className="flex items-center gap-2 text-sm font-semibold">
        <IconWallet size={17} className="text-accent" />
        Wallet &amp; Token
      </span>

      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground/70">Wallet status</dt>
          <dd className="font-medium">
            {isLinked ? "Connected" : "Not connected"}
          </dd>
        </div>
        {activeAddr && (
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground/70">Address</dt>
            <dd className="font-mono text-xs">{shortAddr(activeAddr)}</dd>
          </div>
        )}
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground/70">Token markets</dt>
          <dd className="flex items-center gap-1.5 font-medium text-gold">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            Coming soon
          </dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted-foreground/70">Platform fee tier</dt>
          <dd className="font-medium">{profile?.fee_tier ?? "standard"}</dd>
        </div>
      </dl>

      {isLinked || connected ? (
        <button
          onClick={onDisconnect}
          className="mt-4 w-full border border-accent py-2 text-sm font-medium text-accent transition-colors hover:bg-accent hover:text-background"
        >
          Disconnect wallet
        </button>
      ) : (
        <button
          onClick={() => setVisible(true)}
          disabled={saving || connecting}
          className="mt-4 w-full border border-foreground py-2 text-sm font-medium transition-colors hover:bg-foreground hover:text-background disabled:opacity-60"
        >
          {connecting || saving ? "Connecting…" : "Connect wallet"}
        </button>
      )}

      <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground/60">
        Connecting links your address for future token-enabled markets. No token
        balance or holder status is assumed until verified on-chain.
      </p>
    </div>
  );
}
