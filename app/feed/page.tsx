"use client";

import AppHeader from "@/components/AppHeader";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";
import LoadingCard from "@/components/LoadingCard";
import PageTransition from "@/components/PageTransition";
import PostCard from "@/components/PostCard";
import SessionGate from "@/components/SessionGate";
import { supabase } from "@/lib/supabase";
import { FeedPost } from "@/lib/types";
import { useEffect, useState } from "react";

export default function FeedPage() {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [meId, setMeId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFeed() {
      const { data: auth } = await supabase.auth.getUser();
      const user = auth.user;
      if (!user) return;

      setMeId(user.id);

      const { data, error } = await supabase
        .from("posts")
        .select(`
          id,
          caption,
          image_url,
          visibility,
          created_at,
          challenge:challenges(id, slug, category, title, description, difficulty, points),
          profile:profiles!posts_user_id_fkey(id, username, avatar_url),
          likes(user_id),
          comments(id)
        `)
        .order("created_at", { ascending: false });
      if (error) {
        alert(error.message);
        setLoading(false);
        return;
      }

      const mapped: FeedPost[] = (data ?? []).map((row: any) => ({
         id: row.id,
         caption: row.caption,
         image_url: row.image_url,
         visibility: row.visibility ?? "public",
         created_at: row.created_at,
         challenge: row.challenge,
         profile: row.profile,
         like_count: row.likes?.length ?? 0,
         comment_count: row.comments?.length ?? 0,
         liked_by_me: (row.likes ?? []).some(
          (like: { user_id: string }) => like.user_id === user.id
         )
      }));

      setPosts(mapped);
      setLoading(false);
    }

    loadFeed();
  }, []);

  return (
    <SessionGate>
      <PageTransition>
        <main className="page">
          <AppHeader title="Feed" subtitle="Real moments from users completing real-world missions." showBell />

          <div className="space-y-5">
            {loading ? (
              <><LoadingCard /><LoadingCard /><LoadingCard /></>
            ) : posts.length ? (
              posts.map((post) => <PostCard key={post.id} post={post} meId={meId} />)
            ) : (
              <EmptyState title="No posts yet" text="Be the first person to upload proof and start the BKFUN feed." />
            )}
          </div>

          <BottomNav />
        </main>
      </PageTransition>
    </SessionGate>
  );
}
