import { prisma } from "@/lib/prisma";
import { getOrCreateDemoUser } from "@/lib/utils";
import DashboardStats from "@/components/DashboardStats";
import DeadlineAlerts from "@/components/DeadlineAlerts";
import ApplicationTable from "@/components/ApplicationTable";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getOrCreateDemoUser();

  const [applications, deadlines] = await Promise.all([
    prisma.application.findMany({
      where: { userId: user.id },
      include: {
        deadlines: { where: { completed: false }, orderBy: { dueDate: "asc" } },
        _count: { select: { emails: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.deadline.findMany({
      where: { completed: false, application: { userId: user.id } },
      include: { application: { select: { id: true, company: true, role: true } } },
      orderBy: { dueDate: "asc" },
    }),
  ]);

  const total = applications.length;
  const applied = applications.filter((a) => a.status !== "SAVED").length;
  const interviewing = applications.filter((a) =>
    ["OA", "PHONE_SCREEN", "INTERVIEW"].includes(a.status)
  ).length;
  const offers = applications.filter((a) => a.status === "OFFER").length;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-neutral-500">
            {user.gmailConnected ? "Gmail connected ✅" : "Gmail not connected yet"}
          </p>
        </div>
        {user.gmailConnected && (
          <form action="/api/gmail/sync" method="post">
            <button
              formAction="/api/gmail/sync"
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              Sync Gmail now
            </button>
          </form>
        )}
      </div>

      <DashboardStats total={total} applied={applied} interviewing={interviewing} offers={offers} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-sm font-semibold text-neutral-700">Recent applications</h2>
          <ApplicationTable applications={applications.slice(0, 8) as any} />
        </div>
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-neutral-700">Upcoming deadlines</h2>
          <DeadlineAlerts deadlines={deadlines as any} />
        </div>
      </div>
    </div>
  );
}
