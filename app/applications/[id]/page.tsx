import { notFound } from "next/navigation";
import { format } from "date-fns";
import { prisma } from "@/lib/prisma";
import StatusBadge from "@/components/StatusBadge";
import MatchScoreBadge from "@/components/MatchScoreBadge";
import EmailSummaryList from "@/components/EmailSummaryList";

export const dynamic = "force-dynamic";

export default async function ApplicationDetailPage({ params }: { params: { id: string } }) {
  const application = await prisma.application.findUnique({
    where: { id: params.id },
    include: {
      deadlines: { orderBy: { dueDate: "asc" } },
      interviews: { orderBy: { scheduledAt: "asc" } },
      emails: { orderBy: { receivedAt: "desc" } },
      resumeVersion: true,
    },
  });

  if (!application) notFound();

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {application.role} @ {application.company}
          </h1>
          <div className="mt-2 flex items-center gap-2">
            <StatusBadge status={application.status} />
            <MatchScoreBadge score={application.matchScore} />
            {application.location && (
              <span className="text-xs text-neutral-500">{application.location}</span>
            )}
          </div>
        </div>
        {application.jobUrl && (
          <a
            href={application.jobUrl}
            target="_blank"
            className="text-sm font-medium text-brand-600 hover:underline"
          >
            View posting →
          </a>
        )}
      </div>

      {application.matchRationale && (
        <div className="rounded-xl border border-neutral-200 bg-white p-4">
          <h2 className="text-sm font-semibold mb-1">AI match rationale</h2>
          <p className="text-sm text-neutral-600">{application.matchRationale}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h2 className="text-sm font-semibold text-neutral-700 mb-2">Deadlines</h2>
          {application.deadlines.length === 0 ? (
            <p className="text-sm text-neutral-400">No deadlines added.</p>
          ) : (
            <ul className="space-y-2">
              {application.deadlines.map((d) => (
                <li
                  key={d.id}
                  className="flex justify-between rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm"
                >
                  <span>{d.type.replace(/_/g, " ")}</span>
                  <span className="text-neutral-500">{format(new Date(d.dueDate), "MMM d, yyyy")}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 className="text-sm font-semibold text-neutral-700 mb-2">Interviews</h2>
          {application.interviews.length === 0 ? (
            <p className="text-sm text-neutral-400">No interviews scheduled.</p>
          ) : (
            <ul className="space-y-2">
              {application.interviews.map((iv) => (
                <li key={iv.id} className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm">
                  <div className="flex justify-between">
                    <span className="font-medium">{iv.type.replace(/_/g, " ")}</span>
                    <span className="text-neutral-500">
                      {format(new Date(iv.scheduledAt), "MMM d, h:mm a")}
                    </span>
                  </div>
                  {iv.notes && <p className="text-neutral-500 mt-1">{iv.notes}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-neutral-700 mb-2">Linked emails</h2>
        <EmailSummaryList emails={application.emails as any} />
      </div>

      {application.notes && (
        <div>
          <h2 className="text-sm font-semibold text-neutral-700 mb-2">Notes</h2>
          <p className="text-sm text-neutral-600 whitespace-pre-wrap">{application.notes}</p>
        </div>
      )}
    </div>
  );
}
