export type Profile = {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  points: number;
  streak_count: number;
  longest_streak: number;
  onboarded: boolean;
  interests: string[];
};

export type Challenge = {
  id: number;
  slug: string;
  category: string;
  title: string;
  description: string;
  why_it_matters: string;
  proof_hint: string;
  difficulty: 1 | 2 | 3;
  points: number;
  estimated_minutes: number;
};

export type FeedPost = {
  id: number;
  caption: string | null;
  image_url: string;
  visibility: "public" | "private";
  created_at: string;
  challenge: Challenge;
  profile: Pick<Profile, "id" | "username" | "avatar_url">;
  like_count: number;
  comment_count: number;
  liked_by_me: boolean;
};
