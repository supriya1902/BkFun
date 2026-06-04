"use client";

import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import PageTransition from "@/components/PageTransition";
import SessionGate from "@/components/SessionGate";
import { supabase } from "@/lib/supabase";
import { Challenge } from "@/lib/types";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ChallengeDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    supabase.from("challenges").select("*").eq("id", params.id).single().then(({ data }) => {
      setChallenge(data as Challenge);
    });
  }, [params.id]);

  async function startChallenge() {
    if (!challenge) return;
    setStarting(true);
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) return;

    await supabase.from("user_challenges").insert({
      user_id: user.id,
      challenge_id: challenge.id,
      status: "started"
    });

    setStarting(false);
    router.push(`/upload?challengeId=${challenge.id}`);
  }

  return (
    <SessionGate>
      <PageTransition>
        <main className="page">
          <AppHeader title={challenge?.title ?? "Mission"} subtitle={challenge?.description ?? "Loading mission..."} />

          {challenge ? (
            <section className="card p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="rounded-full bg-zinc-800 px-3 py-1 text-xs font-black text-zinc-300">{challenge.category}</span>
                <span className="font-black text-white">+{challenge.points} pts</span>
              </div>

              <div className="space-y-4">
                <div className="card-soft p-4">
                  <p className="text-xs font-black uppercase tracking-wider text-zinc-500">What to do</p>
                  <p className="mt-2 text-readable">{challenge.description}</p>
                </div>

                <div className="card-soft p-4">
                  <p className="text-xs font-black uppercase tracking-wider text-zinc-500">Why it matters</p>
                  <p className="mt-2 text-readable">{challenge.why_it_matters}</p>
                </div>

                <div className="card-soft p-4">
                  <p className="text-xs font-black uppercase tracking-wider text-zinc-500">Proof needed</p>
                  <p className="mt-2 text-readable">{challenge.proof_hint}</p>
                </div>
              </div>

              <button onClick={startChallenge} disabled={starting} className="btn-primary mt-5">
                {starting ? "Starting..." : "Start Mission"}
              </button>
            </section>
          ) : (
            <div className="card p-5 text-readable">Loading challenge...</div>
          )}

          <BottomNav />
        </main>
      </PageTransition>
    </SessionGate>
  );
}
