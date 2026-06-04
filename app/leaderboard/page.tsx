"use client";

import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";
import LoadingCard from "@/components/LoadingCard";
import PageTransition from "@/components/PageTransition";
import SessionGate from "@/components/SessionGate";
import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";

export default function LeaderboardPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("profiles").select("id, username, avatar_url, points").order("points", { ascending: false }).limit(10).then(({ data }) => {
      setUsers(data ?? []);
      setLoading(false);
    });
  }, []);

  return (
    <SessionGate>
      <PageTransition>
        <main className="page">
          <AppHeader title="Leaderboard" subtitle="Top explorers by total points. Weekly ranking can be added later." />

          <div className="space-y-3">
            {loading ? <><LoadingCard /><LoadingCard /></> : users.length ? users.map((user, index) => (
              <div key={user.id} className="card flex items-center gap-3 p-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white font-black text-black">{index + 1}</span>
                {user.avatar_url ? <img src={user.avatar_url} alt={user.username} className="h-11 w-11 rounded-full object-cover" /> : <div className="flex h-11 w-11 items-center justify-center rounded-full bg-zinc-700 font-black">{user.username?.[0]?.toUpperCase()}</div>}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-black">@{user.username}</p>
                  <p className="text-sm text-zinc-400">{user.points} points</p>
                </div>
              </div>
            )) : <EmptyState title="No rankings yet" text="Complete missions to appear on the leaderboard." />}
          </div>

          <BottomNav />
        </main>
      </PageTransition>
    </SessionGate>
  );
}
