"use client";

import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import PageTransition from "@/components/PageTransition";
import SessionGate from "@/components/SessionGate";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function SettingsPage() {
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return;
      const { data } = await supabase.from("profiles").select("username").eq("id", auth.user.id).single();
      setUsername(data?.username ?? "");
    }
    load();
  }, []);

  async function saveSettings() {
    setSaving(true);
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) return;

    let avatarUrl: string | undefined;

    if (avatar) {
      if (!avatar.type.startsWith("image/")) return alert("Please choose an image.");
      if (avatar.size > 5 * 1024 * 1024) return alert("Image must be under 5MB.");

      const path = `${user.id}/avatar-${Date.now()}-${avatar.name.replace(/\s+/g, "-").toLowerCase()}`;
      const upload = await supabase.storage.from("proofs").upload(path, avatar, { upsert: true });
      if (!upload.error) avatarUrl = supabase.storage.from("proofs").getPublicUrl(path).data.publicUrl;
    }

    const payload: { username: string; avatar_url?: string } = { username: username.trim().toLowerCase() };
    if (avatarUrl) payload.avatar_url = avatarUrl;

    const { error } = await supabase.from("profiles").update(payload).eq("id", user.id);
    setSaving(false);
    if (error) alert(error.message);
    else alert("Settings saved.");
  }

  async function signOut() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  return (
    <SessionGate>
      <PageTransition>
        <main className="page">
          <AppHeader title="Settings" subtitle="Edit your profile, privacy, and account." />

          <section className="card p-4">
            <label className="mb-4 block">
              <span className="mb-2 block text-sm font-black text-zinc-300">Username</span>
              <input value={username} onChange={(event) => setUsername(event.target.value)} className="input" />
            </label>

            <label className="mb-4 block">
              <span className="mb-2 block text-sm font-black text-zinc-300">Profile photo</span>
              <input type="file" accept="image/*" onChange={(event) => setAvatar(event.target.files?.[0] ?? null)} className="input" />
            </label>

            <button onClick={saveSettings} className="btn-primary">{saving ? "Saving..." : "Save Settings"}</button>
            <button onClick={signOut} className="btn-secondary mt-3">Sign Out</button>

            <div className="mt-5 space-y-2 text-sm text-zinc-400">
              <Link className="block" href="/terms">Terms of Service</Link>
              <Link className="block" href="/privacy">Privacy Policy</Link>
            </div>
          </section>

          <BottomNav />
        </main>
      </PageTransition>
    </SessionGate>
  );
}
