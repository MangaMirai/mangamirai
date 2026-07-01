"use client";

import React from "react";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/lib/theme";
import { I18nProvider } from "@/lib/i18n";
import { SupabaseAuthProvider } from "@/lib/supabase/provider";
import { WalletProvider } from "@/components/wallet/WalletProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <I18nProvider>
        <SupabaseAuthProvider>
          <WalletProvider>
            {children}
            <Toaster
              position="top-center"
              toastOptions={{
                className:
                  "!bg-card !text-foreground !border !border-border !rounded-none",
              }}
            />
          </WalletProvider>
        </SupabaseAuthProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
