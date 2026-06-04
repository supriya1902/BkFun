"use client";

import PageTransition from "@/components/PageTransition";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) router.replace("/");
    });
  }, [router]);

  async function loginWithEmail() {
    if (!email.trim()) return alert("Enter your email first.");
    setLoading(true);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin }
    });

    setLoading(false);
    if (error) alert(error.message);
    else alert("Check your email for the login link.");
  }

  async function loginWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google" });
    if (error) alert(error.message);
  }

  return (
    <PageTransition>
      <main className="page flex min-h-screen items-center">
        <section className="w-full">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-white text-2xl font-black text-black">B</div>
            <h1 className="heading-lg">Welcome to BKFUN</h1>
            <p className="mt-2 text-sm text-readable">Don’t just scroll life. Do life.</p>
          </div>

          <div className="card p-5">
            <div className="space-y-4">
              <input type="email" placeholder="Enter your email" value={email} onChange={(event) => setEmail(event.target.value)} className="input" />
              <button onClick={loginWithEmail} disabled={loading} className="btn-primary">{loading ? "Sending link..." : "Continue with Email"}</button>
              <button onClick={loginWithGoogle} className="btn-secondary">Continue with Google</button>
            </div>
          </div>

          <p className="mt-4 text-center text-xs leading-5 text-zinc-500">
            By continuing, you agree to BKFUN's Terms and Privacy Policy.
          </p>
        </section>
      </main>
    </PageTransition>
  );
}
