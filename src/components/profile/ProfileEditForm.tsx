"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { Profile } from "@/lib/supabase/types";
import { updateProfile } from "@/lib/actions/profile";
import { useAuth } from "@/lib/supabase/provider";

export function ProfileEditForm({ profile }: { profile: Profile | null }) {
  const { refresh } = useAuth();
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState(profile?.username ?? "");
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? "");
  const [saving, setSaving] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateProfile({
      username,
      display_name: displayName,
      avatar_url: avatarUrl,
    });
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Profile updated.");
    await refresh();
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="border border-foreground px-4 py-2 text-sm font-medium transition-colors hover:bg-foreground hover:text-background"
      >
        Edit profile
      </button>
    );
  }

  return (
    <form
      onSubmit={save}
      className="w-full border border-foreground bg-card p-5"
    >
      <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-muted-foreground/60">
        Edit profile
      </h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field label="Username" value={username} onChange={setUsername} placeholder="ronin_reads" />
        <Field label="Display name" value={displayName} onChange={setDisplayName} placeholder="Aoi" />
        <div className="sm:col-span-2">
          <Field label="Avatar URL" value={avatarUrl} onChange={setAvatarUrl} placeholder="https://…" />
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="border border-foreground px-4 py-2 text-sm transition-colors hover:bg-muted/50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="border border-foreground bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-accent hover:border-accent disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
        {label}
      </span>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-foreground bg-transparent px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground/40 focus:border-accent"
      />
    </label>
  );
}
