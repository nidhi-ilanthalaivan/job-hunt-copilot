import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const application = await prisma.application.findUnique({
    where: { id: params.id },
    include: {
      deadlines: { orderBy: { dueDate: "asc" } },
      interviews: { orderBy: { scheduledAt: "asc" } },
      emails: { orderBy: { receivedAt: "desc" } },
      resumeVersion: true,
    },
  });

  if (!application) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ application });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();

  const application = await prisma.application.update({
    where: { id: params.id },
    data: {
      ...body,
      appliedDate: body.appliedDate ? new Date(body.appliedDate) : undefined,
    },
  });

  return NextResponse.json({ application });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  await prisma.application.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
