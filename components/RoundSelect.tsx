"use client";
import { useRouter } from "next/navigation";

export default function RoundSelect({ rounds, value }: { rounds: { round: string; label: string }[]; value: string }) {
  const router = useRouter();
  return (
    <label className="roundsel">
      <span className="sr">Choose a round</span>
      <select value={value} onChange={(e) => router.push(`/scores?round=${encodeURIComponent(e.target.value)}`)}>
        {rounds.map((r) => <option key={r.round} value={r.round}>{r.label}</option>)}
      </select>
    </label>
  );
}
