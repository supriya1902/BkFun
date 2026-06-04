"use client";

import { FeedPost } from "@/lib/types";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useState } from "react";

export default function PostCard({ post, meId }: { post: FeedPost; meId: string }) {
  const [liked, setLiked] = useState(post.liked_by_me);
  const [likeCount, setLikeCount] = useState(post.like_count);
  const [commentCount, setCommentCount] = useState(post.comment_count);
  const [comment, setComment] = useState("");
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [saving, setSaving] = useState(false);

  async function toggleLike() {
    if (saving) return;
    setSaving(true);

    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikeCount((value) => value + (nextLiked ? 1 : -1));

    const request = nextLiked
      ? supabase.from("likes").insert({ user_id: meId, post_id: post.id })
      : supabase.from("likes").delete().eq("user_id", meId).eq("post_id", post.id);

    const { error } = await request;

    if (error) {
      setLiked(!nextLiked);
      setLikeCount((value) => value + (nextLiked ? -1 : 1));
      alert(error.message);
    }

    setSaving(false);
  }

  async function addComment() {
    const body = comment.trim();
    if (!body) return;

    const { error } = await supabase.from("comments").insert({
      user_id: meId,
      post_id: post.id,
      body
    });

    if (error) alert(error.message);
    else {
      setComment("");
      setCommentCount((value) => value + 1);
      setShowCommentBox(false);
    }
  }

  async function reportPost() {
    const reason = window.prompt("Why are you reporting this post?");
    if (!reason) return;

    const { error } = await supabase.from("reports").insert({
      reporter_id: meId,
      post_id: post.id,
      reported_user_id: post.profile.id,
      reason
    });

    if (error) alert(error.message);
    else alert("Report submitted.");
  }

  return (
    <article className="card overflow-hidden">
      <div className="p-4">
        <div className="flex items-center justify-between gap-3">
          <Link href={`/users/${post.profile.id}`} className="flex min-w-0 items-center gap-3">
            {post.profile.avatar_url ? (
              <img src={post.profile.avatar_url} alt={post.profile.username} className="h-10 w-10 rounded-full object-cover" />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-700 font-black text-white">
                {post.profile.username?.[0]?.toUpperCase() ?? "U"}
              </div>
            )}

            <div className="min-w-0">
              <p className="truncate text-sm font-black text-white">@{post.profile.username}</p>
              <p className="truncate text-xs text-zinc-500">{new Date(post.created_at).toLocaleString()}</p>
            </div>
          </Link>

          <button onClick={reportPost} className="text-xs font-bold text-zinc-400">Report</button>
        </div>
      </div>

      <img src={post.image_url} alt={post.challenge.title} className="h-72 w-full object-cover" loading="lazy" />

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="break-safe text-base font-black text-white">{post.challenge.title}</h3>
          <span className="whitespace-nowrap rounded-full bg-zinc-800 px-3 py-1 text-xs text-zinc-300">+{post.challenge.points}</span>
        </div>

        {post.caption ? <p className="mt-2 break-safe text-sm text-readable">{post.caption}</p> : null}

        <div className="mt-4 flex gap-3">
          <button onClick={toggleLike} className={`flex-1 rounded-xl border px-4 py-3 text-sm font-black ${liked ? "border-white bg-white text-black" : "border-zinc-700 bg-zinc-900 text-white"}`}>
            {liked ? `Liked • ${likeCount}` : `Like • ${likeCount}`}
          </button>
          <button onClick={() => setShowCommentBox((value) => !value)} className="flex-1 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-black text-white">
            Comment • {commentCount}
          </button>
        </div>

        <Link href={`/challenges/${post.challenge.id}`} className="mt-3 block rounded-xl bg-white px-4 py-3 text-center text-sm font-black text-black">
          Try this mission
        </Link>

        {showCommentBox ? (
          <div className="mt-3 flex gap-2">
            <input value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Say something positive..." className="input min-h-0 flex-1 py-3" />
            <button onClick={addComment} className="rounded-xl bg-white px-4 text-sm font-black text-black">Post</button>
          </div>
        ) : null}
      </div>
    </article>
  );
}
