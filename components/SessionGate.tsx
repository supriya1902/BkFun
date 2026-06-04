"use client";

import { supabase } from "@/lib/supabase";
import { ensureProfile } from "@/lib/profile";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function SessionGate({
  children,
  requireOnboarding = true
}: {
  children: React.ReactNode;
  requireOnboarding?: boolean;
}) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function check() {
      const { data } = await supabase.auth.getSession();
      if (!mounted) return;

      if (!data.session) {
        router.replace("/login");
        return;
      }

      const profile = await ensureProfile();

      if (requireOnboarding && profile && !profile.onboarded) {
        router.replace("/onboarding");
        return;
      }

      setChecking(false);
    }

    check();

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/login");
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, [router, requireOnboarding]);

  if (checking) {
    return (
      <main className="page">
        <div className="card p-5">
          <p className="text-readable">Loading your BKFUN world...</p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
