import { STATUS_COLORS, STATUS_LABELS, cn } from "@/lib/utils";

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2.5 py-1 text-xs font-medium",
        STATUS_COLORS[status] || "bg-gray-100 text-gray-700"
      )}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}
