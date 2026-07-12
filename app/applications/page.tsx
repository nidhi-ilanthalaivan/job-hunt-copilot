import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getOrCreateDemoUser, STATUS_LABELS } from "@/lib/utils";
import ApplicationTable from "@/components/ApplicationTable";

export const dynamic = "force-dynamic";

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const user = await getOrCreateDemoUser();
  const status = searchParams.status;

  const applications = await prisma.application.findMany({
    where: { userId: user.id, ...(status ? { status: status as any } : {}) },
    include: {
      deadlines: { where: { completed: false }, orderBy: { dueDate: "asc" } },
      _count: { select: { emails: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Applications</h1>
        <Link
          href="/applications/new"
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          + Add application
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href="/applications"
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            !status ? "bg-brand-600 text-white" : "bg-neutral-100 text-neutral-600"
          }`}
        >
          All
        </Link>
        {Object.entries(STATUS_LABELS).map(([key, label]) => (
          <Link
            key={key}
            href={`/applications?status=${key}`}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              status === key ? "bg-brand-600 text-white" : "bg-neutral-100 text-neutral-600"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      <ApplicationTable applications={applications as any} />
    </div>
  );
}
