import { Challenge } from "@/lib/types";
import Link from "next/link";

export default function ChallengeCard({ challenge }: { challenge: Challenge }) {
  return (
    <article className="card p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="rounded-full bg-zinc-800 px-3 py-1 text-[11px] font-black text-zinc-300">
          {challenge.category}
        </span>
        <span className="whitespace-nowrap text-sm font-black text-white">+{challenge.points} pts</span>
      </div>

      <h3 className="break-safe text-lg font-black text-white">{challenge.title}</h3>
      <p className="mt-2 break-safe text-sm text-readable">{challenge.description}</p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="card-soft p-3">
          <p className="text-xs text-zinc-500">Difficulty</p>
          <p className="mt-1 text-sm text-yellow-400">{"★".repeat(challenge.difficulty)}</p>
        </div>
        <div className="card-soft p-3">
          <p className="text-xs text-zinc-500">Time</p>
          <p className="mt-1 text-sm font-bold text-white">{challenge.estimated_minutes} min</p>
        </div>
      </div>

      <Link href={`/challenges/${challenge.id}`} className="mt-4 block rounded-xl bg-white px-4 py-3 text-center text-sm font-black text-black">
        View Mission
      </Link>
    </article>
  );
}
