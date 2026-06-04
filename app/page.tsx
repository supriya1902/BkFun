"use client";

import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import ChallengeCard from "@/components/ChallengeCard";
import LoadingCard from "@/components/LoadingCard";
import PageTransition from "@/components/PageTransition";
import SessionGate from "@/components/SessionGate";
import StatCard from "@/components/StatCard";
import { pickDailyChallenges } from "@/lib/challenges";
import { getLevel, getLevelProgress } from "@/lib/levels";
import { supabase } from "@/lib/supabase";
import { Challenge, Profile } from "@/lib/types";
import { Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const [daily, setDaily] = useState<Challenge[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [done, setDone] = useState(0);

  useEffect(() => {
    async function loadHome() {
      const { data: auth } = await supabase.auth.getUser();
      const user = auth.user;
      if (!user) return;

      const [profileResult, postsResult, challengesResult] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("posts").select("challenge_id").eq("user_id", user.id),
        supabase.from("challenges").select("*").eq("is_active", true)
      ]);

      const completedIds = postsResult.data?.map((post) => post.challenge_id) ?? [];
      setProfile(profileResult.data);
      setDone(postsResult.data?.length ?? 0);
      setDaily(pickDailyChallenges((challengesResult.data ?? []) as Challenge[], completedIds));
      setLoading(false);
    }

    loadHome();
  }, []);

  const points = profile?.points ?? 0;
  const level = getLevel(points);
  const progress = getLevelProgress(points);

  return (
    <SessionGate>
      <PageTransition>
        <main className="page">
          <AppHeader title={`Hey, ${profile?.username ?? "BKFUN user"}`} subtitle="Pick one mission, do it for real, and upload proof." showBell />

          <section className="card mb-6 p-5">
            <div className="chip"><Sparkles size={14} /> Today’s Momentum</div>
            <h2 className="heading-lg mt-4">{level.name}</h2>
            <p className="mt-2 text-sm text-readable">{progress.label}</p>
            <div className="mt-3 h-2 rounded-full bg-zinc-800">
              <div className="h-2 rounded-full bg-white" style={{ width: `${progress.percent}%` }} />
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <StatCard label="Points" value={points} />
              <StatCard label="Done" value={done} />
              <StatCard label="Streak" value={`🔥 ${profile?.streak_count ?? 0}`} />
            </div>
          </section>

          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-black">Today’s Missions</h2>
              <span className="whitespace-nowrap text-sm text-zinc-500">safe picks</span>
            </div>

            <div className="space-y-4">
              {loading ? (
                <><LoadingCard /><LoadingCard /><LoadingCard /></>
              ) : (
                daily.map((challenge) => <ChallengeCard key={challenge.id} challenge={challenge} />)
              )}
            </div>
          </section>

          <BottomNav />
        </main>
      </PageTransition>
    </SessionGate>
  );
}
