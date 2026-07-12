import { format, differenceInCalendarDays } from "date-fns";
import Link from "next/link";

type Deadline = {
  id: string;
  type: string;
  dueDate: string;
  description?: string | null;
  application: { id: string; company: string; role: string };
};

export default function DeadlineAlerts({ deadlines }: { deadlines: Deadline[] }) {
  if (deadlines.length === 0) {
    return (
      <div className="rounded-xl border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
        No upcoming deadlines. 🎉
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-neutral-200 bg-white divide-y divide-neutral-100">
      {deadlines.slice(0, 6).map((d) => {
        const daysLeft = differenceInCalendarDays(new Date(d.dueDate), new Date());
        const urgent = daysLeft <= 2;
        return (
          <Link
            key={d.id}
            href={`/applications/${d.application.id}`}
            className="flex items-center justify-between px-4 py-3 hover:bg-neutral-50"
          >
            <div>
              <div className="text-sm font-medium">
                {d.application.company} · {d.application.role}
              </div>
              <div className="text-xs text-neutral-500">
                {d.type.replace(/_/g, " ")} {d.description ? `— ${d.description}` : ""}
              </div>
            </div>
            <div className={`text-xs font-semibold ${urgent ? "text-red-600" : "text-amber-700"}`}>
              {daysLeft < 0 ? "Overdue" : daysLeft === 0 ? "Today" : `${daysLeft}d`}
              <div className="text-[10px] text-neutral-400 font-normal text-right">
                {format(new Date(d.dueDate), "MMM d")}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
