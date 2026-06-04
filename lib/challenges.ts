import { Challenge } from "./types";

export function pickDailyChallenges(all: Challenge[], completedIds: number[]) {
  const available = all.filter((challenge) => !completedIds.includes(challenge.id));
  const pool = available.length >= 3 ? available : all;
  const today = new Date().toISOString().slice(0, 10);
  const seed = [...today].reduce((acc, char) => acc + char.charCodeAt(0), 0);

  return [...pool]
    .sort((a, b) => ((a.id * 31 + seed) % 97) - ((b.id * 31 + seed) % 97))
    .slice(0, 3);
}

export const interestOptions = [
  "Social",
  "Solo",
  "Self-growth",
  "Creative",
  "Physical",
  "Kindness",
  "Learning",
  "Digital detox"
];
