import { cn } from "@/lib/utils";

export default function MatchScoreBadge({ score }: { score: number | null | undefined }) {
  if (score === null || score === undefined) {
    return <span className="text-xs text-neutral-400">—</span>;
  }

  const color =
    score >= 80
      ? "bg-green-100 text-green-700"
      : score >= 60
      ? "bg-amber-100 text-amber-700"
      : "bg-red-100 text-red-700";

  return (
    <span className={cn("inline-block rounded-full px-2.5 py-1 text-xs font-semibold", color)}>
      {score}% match
    </span>
  );
}
