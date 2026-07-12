import { format } from "date-fns";

type Email = {
  id: string;
  fromAddress: string;
  subject: string;
  receivedAt: string;
  category: string;
  summary: string;
  suggestedAction?: string | null;
};

const CATEGORY_COLORS: Record<string, string> = {
  "Interview Invite": "bg-indigo-100 text-indigo-700",
  "OA Invite": "bg-amber-100 text-amber-700",
  Offer: "bg-green-100 text-green-700",
  Rejection: "bg-red-100 text-red-700",
  "Recruiter Outreach": "bg-blue-100 text-blue-700",
  "Application Confirmation": "bg-gray-100 text-gray-700",
  "Follow-up Needed": "bg-purple-100 text-purple-700",
};

export default function EmailSummaryList({ emails }: { emails: Email[] }) {
  if (emails.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 p-6 text-center text-sm text-neutral-500">
        No emails linked yet. Connect Gmail and sync to pull in recruiter messages.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {emails.map((email) => (
        <div key={email.id} className="rounded-xl border border-neutral-200 bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-sm font-medium">{email.subject}</div>
              <div className="text-xs text-neutral-400">
                {email.fromAddress} · {format(new Date(email.receivedAt), "MMM d, h:mm a")}
              </div>
            </div>
            <span
              className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-medium ${
                CATEGORY_COLORS[email.category] || "bg-gray-100 text-gray-700"
              }`}
            >
              {email.category}
            </span>
          </div>
          <p className="mt-2 text-sm text-neutral-700">{email.summary}</p>
          {email.suggestedAction && (
            <p className="mt-2 text-xs font-medium text-brand-700">→ {email.suggestedAction}</p>
          )}
        </div>
      ))}
    </div>
  );
}
