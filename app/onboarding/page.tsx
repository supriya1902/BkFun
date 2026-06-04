"use client";

import PageTransition from "@/components/PageTransition";
import SessionGate from "@/components/SessionGate";
import { interestOptions } from "@/lib/challenges";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  function toggleInterest(item: string) {
    setInterests((current) =>
      current.includes(item) ? current.filter((x) => x !== item) : [...current, item]
    );
  }

  async function finish() {
    if (!username.trim()) return alert("Choose a username.");
    setSaving(true);

    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({ username: username.trim().toLowerCase(), interests, onboarded: true })
      .eq("id", user.id);

    setSaving(false);
    if (error) alert(error.message);
    else router.replace("/");
  }

  return (
    <SessionGate requireOnboarding={false}>
      <PageTransition>
        <main className="page flex min-h-screen items-center">
          <section className="w-full">
            <div className="chip mb-4">Step {step} of 3</div>

            {step === 1 ? (
              <div className="card p-5">
                <h1 className="heading-lg">Build your real-life identity</h1>
                <p className="mt-3 text-readable">BKFUN gives you small, safe missions that help you do more real things and collect proof of your growth.</p>
                <button onClick={() => setStep(2)} className="btn-primary mt-5">Start Setup</button>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="card p-5">
                <h1 className="heading-lg">Choose your vibe</h1>
                <p className="mt-2 text-sm text-readable">Pick categories you want more often.</p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  {interestOptions.map((item) => (
                    <button
                      key={item}
                      onClick={() => toggleInterest(item)}
                      className={`rounded-2xl border p-3 text-sm font-black ${interests.includes(item) ? "border-white bg-white text-black" : "border-zinc-700 bg-zinc-900 text-white"}`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <button onClick={() => setStep(3)} className="btn-primary mt-5">Continue</button>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="card p-5">
                <h1 className="heading-lg">Create your profile</h1>
                <p className="mt-2 text-sm text-readable">This name appears on your posts and profile.</p>
                <input value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Username" className="input mt-5" />
                <button onClick={finish} disabled={saving} className="btn-primary mt-5">{saving ? "Saving..." : "Enter BKFUN"}</button>
              </div>
            ) : null}
          </section>
        </main>
      </PageTransition>
    </SessionGate>
  );
}
