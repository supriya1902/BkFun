"use client";

import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";
import PageTransition from "@/components/PageTransition";
import SessionGate from "@/components/SessionGate";
import { supabase } from "@/lib/supabase";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function PublicUserPage() {
  const params = useParams<{ id: string }>();
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [meId, setMeId] = useState("");

  useEffect(() => {
    async function load() {
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user) setMeId(auth.user.id);

      const [profileResult, postsResult] = await Promise.all([
        supabase.from("profiles").select("id, username, avatar_url, points, streak_count").eq("id", params.id).single(),
        supabase.from("posts").select(`id, image_url, caption, created_at, challenge:challenges(title, points)`).eq("user_id", params.id).eq("visibility", "public").order("created_at", { ascending: false })
      ]);
      setProfile(profileResult.data);
      setPosts(postsResult.data ?? []);
    }
    load();
  }, [params.id]);

  async function follow() {
    if (!meId || !profile) return;
    await supabase.from("follows").insert({ follower_id: meId, following_id: profile.id });
    alert("Following.");
  }

  return (
    <SessionGate>
      <PageTransition>
        <main className="page">
          <AppHeader title={profile ? `@${profile.username}` : "User"} subtitle={profile ? `${profile.points} points • ${profile.streak_count} day streak` : "Loading profile..."} />

          {profile ? (
            <section className="card p-5">
              <div className="flex items-center gap-4">
                {profile.avatar_url ? <img src={profile.avatar_url} alt={profile.username} className="h-20 w-20 rounded-full object-cover" /> : <div className="flex h-20 w-20 items-center justify-center rounded-full bg-zinc-700 text-2xl font-black">{profile.username?.[0]?.toUpperCase()}</div>}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-2xl font-black">@{profile.username}</p>
                  <p className="text-readable">{profile.points} points</p>
                </div>
              </div>
              {meId !== profile.id ? <button onClick={follow} className="btn-primary mt-5">Follow</button> : null}
            </section>
          ) : null}

          <section className="mt-6 space-y-3">
            {posts.length ? posts.map((post) => (
              <div key={post.id} className="card flex gap-3 p-3">
                <img src={post.image_url} alt={post.challenge.title} className="h-20 w-20 rounded-xl object-cover" />
                <div className="min-w-0">
                  <p className="font-black">{post.challenge.title}</p>
                  <p className="line-clamp-2 text-sm text-readable">{post.caption}</p>
                </div>
              </div>
            )) : <EmptyState title="No public posts" text="This user has no public proof yet." />}
          </section>

          <BottomNav />
        </main>
      </PageTransition>
    </SessionGate>
  );
}
