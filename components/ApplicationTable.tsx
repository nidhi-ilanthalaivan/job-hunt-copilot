"use client";

import Link from "next/link";
import { format } from "date-fns";
import StatusBadge from "./StatusBadge";
import MatchScoreBadge from "./MatchScoreBadge";

export type ApplicationRow = {
  id: string;
  company: string;
  role: string;
  status: string;
  matchScore?: number | null;
  appliedDate?: string | null;
  location?: string | null;
  deadlines: { id: string; dueDate: string; type: string }[];
  _count?: { emails: number };
};

export default function ApplicationTable({ applications }: { applications: ApplicationRow[] }) {
  if (applications.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 p-10 text-center text-neutral-500">
        No applications yet.{" "}
        <Link href="/applications/new" className="text-brand-600 font-medium">
          Add your first one →
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white">
      <table className="min-w-full divide-y divide-neutral-200 text-sm">
        <thead className="bg-neutral-50 text-left text-xs font-semibold uppercase text-neutral-500">
          <tr>
            <th className="px-4 py-3">Company</th>
            <th className="px-4 py-3">Role</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Match</th>
            <th className="px-4 py-3">Next deadline</th>
            <th className="px-4 py-3">Emails</th>
            <th className="px-4 py-3">Applied</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {applications.map((app) => {
            const nextDeadline = app.deadlines?.[0];
            return (
              <tr key={app.id} className="hover:bg-neutral-50">
                <td className="px-4 py-3">
                  <Link href={`/applications/${app.id}`} className="font-medium text-brand-700 hover:underline">
                    {app.company}
                  </Link>
                  {app.location && <div className="text-xs text-neutral-400">{app.location}</div>}
                </td>
                <td className="px-4 py-3">{app.role}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={app.status} />
                </td>
                <td className="px-4 py-3">
                  <MatchScoreBadge score={app.matchScore} />
                </td>
                <td className="px-4 py-3">
                  {nextDeadline ? (
                    <span className="text-xs font-medium text-amber-700">
                      {format(new Date(nextDeadline.dueDate), "MMM d")} · {nextDeadline.type}
                    </span>
                  ) : (
                    <span className="text-xs text-neutral-400">None</span>
                  )}
                </td>
                <td className="px-4 py-3 text-neutral-500">{app._count?.emails ?? 0}</td>
                <td className="px-4 py-3 text-neutral-500">
                  {app.appliedDate ? format(new Date(app.appliedDate), "MMM d, yyyy") : "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
