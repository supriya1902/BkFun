import { supabase } from "./supabase";

export async function ensureProfile() {
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return null;

  const { data: existing } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (existing) return existing;

  const username = user.email?.split("@")[0] ?? `user_${user.id.slice(0, 6)}`;

  const { data } = await supabase
    .from("profiles")
    .insert({ id: user.id, username })
    .select("*")
    .single();

  return data;
}
