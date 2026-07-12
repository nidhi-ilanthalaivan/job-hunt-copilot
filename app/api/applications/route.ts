import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateDemoUser } from "@/lib/utils";
import { scoreResumeMatch } from "@/lib/openai";

export async function GET(req: NextRequest) {
  const user = await getOrCreateDemoUser();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const applications = await prisma.application.findMany({
    where: {
      userId: user.id,
      ...(status ? { status: status as any } : {}),
    },
    include: {
      deadlines: { where: { completed: false }, orderBy: { dueDate: "asc" } },
      interviews: { orderBy: { scheduledAt: "asc" } },
      _count: { select: { emails: true } },
    },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ applications });
}

export async function POST(req: NextRequest) {
  const user = await getOrCreateDemoUser();
  const body = await req.json();

  const {
    company,
    role,
    jobUrl,
    jobDescription,
    status,
    source,
    location,
    salaryRange,
    notes,
    appliedDate,
    resumeVersionId,
  } = body;

  if (!company || !role) {
    return NextResponse.json({ error: "company and role are required" }, { status: 400 });
  }

  // If we have a job description + a resume on file, score the match right away.
  let matchScore: number | undefined;
  let matchRationale: string | undefined;

  if (jobDescription && resumeVersionId) {
    const resume = await prisma.resumeVersion.findUnique({ where: { id: resumeVersionId } });
    if (resume) {
      try {
        const result = await scoreResumeMatch(resume.content, jobDescription);
        matchScore = result.score;
        matchRationale = result.rationale;
      } catch (err) {
        console.error("Match scoring failed:", err);
      }
    }
  }

  const application = await prisma.application.create({
    data: {
      userId: user.id,
      company,
      role,
      jobUrl,
      jobDescription,
      status: status || "SAVED",
      source,
      location,
      salaryRange,
      notes,
      appliedDate: appliedDate ? new Date(appliedDate) : undefined,
      resumeVersionId,
      matchScore,
      matchRationale,
    },
  });

  return NextResponse.json({ application }, { status: 201 });
}
