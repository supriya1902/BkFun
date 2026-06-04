"use client";

import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";
import LoadingCard from "@/components/LoadingCard";
import PageTransition from "@/components/PageTransition";
import SessionGate from "@/components/SessionGate";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function NotificationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) return;
      const { data } = await supabase.from("notifications").select("*").eq("user_id", auth.user.id).order("created_at", { ascending: false }).limit(20);
      setItems(data ?? []);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <SessionGate>
      <PageTransition>
        <main className="page">
          <AppHeader title="Notifications" subtitle="Your BKFUN activity and reminders." />

          <div className="space-y-3">
            {loading ? <LoadingCard /> : items.length ? items.map((item) => (
              <Link href={item.href ?? "/"} key={item.id} className="card block p-4">
                <p className="font-black">{item.title}</p>
                <p className="mt-1 text-sm text-readable">{item.body}</p>
              </Link>
            )) : <EmptyState title="No notifications" text="Complete missions and interact with others to see updates here." />}
          </div>

          <BottomNav />
        </main>
      </PageTransition>
    </SessionGate>
  );
}
