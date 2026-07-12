import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateDemoUser } from "@/lib/utils";

export async function GET() {
  const user = await getOrCreateDemoUser();

  const deadlines = await prisma.deadline.findMany({
    where: {
      completed: false,
      application: { userId: user.id },
    },
    include: { application: { select: { id: true, company: true, role: true } } },
    orderBy: { dueDate: "asc" },
  });

  return NextResponse.json({ deadlines });
}

export async function POST(req: NextRequest) {
  const { applicationId, type, dueDate, description } = await req.json();

  if (!applicationId || !type || !dueDate) {
    return NextResponse.json(
      { error: "applicationId, type, and dueDate are required" },
      { status: 400 }
    );
  }

  const deadline = await prisma.deadline.create({
    data: { applicationId, type, dueDate: new Date(dueDate), description },
  });

  return NextResponse.json({ deadline }, { status: 201 });
}
