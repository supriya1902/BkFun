"use client";

import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import PageTransition from "@/components/PageTransition";
import SessionGate from "@/components/SessionGate";
import { validateCaption, validateImage } from "@/lib/safety";
import { supabase } from "@/lib/supabase";
import { Challenge } from "@/lib/types";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export default function UploadPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const presetChallengeId = searchParams.get("challengeId");

  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [challengeId, setChallengeId] = useState("");
  const [caption, setCaption] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [image, setImage] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const previewUrl = useMemo(() => (image ? URL.createObjectURL(image) : null), [image]);

  useEffect(() => {
    async function loadChallenges() {
      const { data } = await supabase.from("challenges").select("*").eq("is_active", true).order("id", { ascending: true });
      const rows = (data ?? []) as Challenge[];
      setChallenges(rows);
      if (presetChallengeId) setChallengeId(presetChallengeId);
      else if (rows[0]) setChallengeId(String(rows[0].id));
    }

    loadChallenges();
  }, [presetChallengeId]);

  function handleFile(file: File | null) {
    const message = validateImage(file);
    setError(message);
    if (!message) setImage(file);
  }

  async function handleUpload() {
    const imageError = validateImage(image);
    const captionError = validateCaption(caption);
    if (imageError || captionError) return setError(imageError || captionError);

    const selected = challenges.find((item) => item.id === Number(challengeId));
    if (!selected || !image) return setError("Please choose a mission and proof image.");

    setSaving(true);
    setError("");

    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) {
      setSaving(false);
      return setError("Please login first.");
    }

    const safeFileName = image.name.replace(/\s+/g, "-").toLowerCase();
    const filePath = `${user.id}/${Date.now()}-${safeFileName}`;

    const upload = await supabase.storage.from("proofs").upload(filePath, image);
    if (upload.error) {
      setSaving(false);
      return setError(upload.error.message);
    }

    const publicUrl = supabase.storage.from("proofs").getPublicUrl(filePath).data.publicUrl;

    const post = await supabase.from("posts").insert({
      user_id: user.id,
      challenge_id: selected.id,
      caption,
      image_url: publicUrl,
      visibility
    });

    if (post.error) {
      setSaving(false);
      return setError(post.error.message);
    }

    const { data: profile } = await supabase.from("profiles").select("points, streak_count, longest_streak, last_completed_date").eq("id", user.id).single();

    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (!profile) {setSaving(false);setError("Profile not found");return;}
    const last = profile.last_completed_date;
    const nextStreak = last === today ? profile.streak_count : last === yesterday ? profile.streak_count + 1 : 1;

    await supabase.from("profiles").update({
      points: (profile?.points ?? 0) + selected.points,
      streak_count: nextStreak,
      longest_streak: Math.max(profile?.longest_streak ?? 0, nextStreak),
      last_completed_date: today
    }).eq("id", user.id);

    await supabase.from("user_challenges").update({
      status: "completed",
      completed_at: new Date().toISOString()
    }).eq("user_id", user.id).eq("challenge_id", selected.id).eq("status", "started");

    await supabase.from("notifications").insert({
      user_id: user.id,
      title: "Proof saved",
      body: `You earned ${selected.points} points for ${selected.title}.`,
      href: "/profile"
    });

    setSaving(false);
    router.push("/profile?success=proof");
  }

  return (
    <SessionGate>
      <PageTransition>
        <main className="page">
          <AppHeader title="Upload Proof" subtitle="Show what you actually completed. Keep it safe, real, and simple." />

          <section className="card p-4">
            <label className="mb-4 block">
              <span className="mb-2 block text-sm font-black text-zinc-300">Mission</span>
              <select value={challengeId} onChange={(event) => setChallengeId(event.target.value)} className="input">
                {challenges.map((challenge) => <option key={challenge.id} value={challenge.id}>{challenge.title}</option>)}
              </select>
            </label>

            <label className="mb-4 block">
              <span className="mb-2 block text-sm font-black text-zinc-300">Proof Image</span>
              <input type="file" accept="image/*" onChange={(event) => handleFile(event.target.files?.[0] ?? null)} className="input" />
            </label>

            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="mb-4 h-56 w-full rounded-2xl object-cover" />
            ) : (
              <div className="mb-4 flex h-40 items-center justify-center rounded-2xl border border-dashed border-zinc-700 bg-zinc-950 p-4 text-center text-sm text-zinc-500">Image preview will appear here</div>
            )}

            <label className="mb-4 block">
              <span className="mb-2 block text-sm font-black text-zinc-300">Caption</span>
              <textarea value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="Write a short caption..." className="input min-h-[120px]" />
              <p className="mt-1 text-right text-xs text-zinc-500">{caption.length}/300</p>
            </label>

            <label className="mb-4 block">
              <span className="mb-2 block text-sm font-black text-zinc-300">Visibility</span>
              <select value={visibility} onChange={(event) => setVisibility(event.target.value as "public" | "private")} className="input">
                <option value="public">Public feed</option>
                <option value="private">Private profile only</option>
              </select>
            </label>

            {error ? <p className="mb-3 break-safe text-sm text-red-400">{error}</p> : null}

            <button onClick={handleUpload} disabled={saving} className="btn-primary">{saving ? "Saving..." : "Save Proof"}</button>
          </section>

          <BottomNav />
        </main>
      </PageTransition>
    </SessionGate>
  );
}
