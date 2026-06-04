"use client";

import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";
import LoadingCard from "@/components/LoadingCard";
import PageTransition from "@/components/PageTransition";
import SessionGate from "@/components/SessionGate";
import StatCard from "@/components/StatCard";
import { getLevel, getLevelProgress } from "@/lib/levels";
import { supabase } from "@/lib/supabase";
import { Profile } from "@/lib/types";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      const { data: auth } = await supabase.auth.getUser();
      const user = auth.user;
      if (!user) return;

      const [profileResult, postsResult] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("posts").select(`id, caption, image_url, visibility, created_at, challenge:challenges(title, points)`).eq("user_id", user.id).order("created_at", { ascending: false })
      ]);

      setProfile(profileResult.data);
      setPosts(postsResult.data ?? []);
      setLoading(false);
    }

    loadProfile();
  }, []);

  if (loading) {
    return (
      <SessionGate>
        <main className="page"><LoadingCard /><div className="mt-4"><LoadingCard /></div><BottomNav /></main>
      </SessionGate>
    );
  }

  const points = profile?.points ?? 0;
  const level = getLevel(points);
  const progress = getLevelProgress(points);

  return (
    <SessionGate>
      <PageTransition>
        <main className="page">
          <section className="card p-5">
            <div className="flex items-center gap-4">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.username} className="h-20 w-20 rounded-full object-cover" />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-zinc-700 text-2xl font-black text-white">
                  {profile?.username?.[0]?.toUpperCase() ?? "U"}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <h1 className="truncate text-2xl font-black text-white">@{profile?.username}</h1>
                <p className="mt-1 text-sm text-readable">{points} total points</p>
                <span className="mt-2 inline-block rounded-full bg-white px-3 py-1 text-xs font-black text-black">{level.name}</span>
              </div>

              <Link href="/settings" className="text-sm font-black text-zinc-300">Edit</Link>
            </div>

            <div className="mt-4 h-2 rounded-full bg-zinc-800">
              <div className="h-2 rounded-full bg-white" style={{ width: `${progress.percent}%` }} />
            </div>
            <p className="mt-2 text-sm text-readable">{progress.label}</p>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <StatCard label="Done" value={posts.length} />
              <StatCard label="Streak" value={profile?.streak_count ?? 0} />
              <StatCard label="Best" value={profile?.longest_streak ?? 0} />
            </div>
          </section>

          <section className="mt-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-black text-white">Life Timeline</h2>
              <span className="whitespace-nowrap text-sm text-zinc-500">{posts.length} posts</span>
            </div>

            <div className="space-y-3">
              {posts.length ? posts.map((post) => (
                <div key={post.id} className="card flex items-center gap-3 p-3">
                  <img src={post.image_url} alt={post.challenge?.title ?? "proof"} className="h-16 w-16 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="break-safe font-black text-white">{post.challenge?.title}</p>
                    <p className="mt-1 text-xs text-zinc-500">{new Date(post.created_at).toLocaleDateString()} • {post.visibility}</p>
                    {post.caption ? <p className="mt-1 line-clamp-2 break-safe text-sm text-zinc-300">{post.caption}</p> : null}
                  </div>
                  <span className="whitespace-nowrap rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-300">+{post.challenge?.points}</span>
                </div>
              )) : (
                <EmptyState title="No missions completed yet" text="Start one daily mission and your proof will appear here." />
              )}
            </div>
          </section>

          <BottomNav />
        </main>
      </PageTransition>
    </SessionGate>
  );
}
