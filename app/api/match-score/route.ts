import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { scoreResumeMatch } from "@/lib/openai";

export async function POST(req: NextRequest) {
  const { applicationId, resumeVersionId, jobDescription } = await req.json();

  let resumeContent: string | undefined;
  let jd = jobDescription;

  if (resumeVersionId) {
    const resume = await prisma.resumeVersion.findUnique({ where: { id: resumeVersionId } });
    resumeContent = resume?.content;
  }

  if (applicationId && !jd) {
    const app = await prisma.application.findUnique({ where: { id: applicationId } });
    jd = app?.jobDescription ?? undefined;
  }

  if (!resumeContent || !jd) {
    return NextResponse.json(
      { error: "Need both resume content and a job description to score." },
      { status: 400 }
    );
  }

  const result = await scoreResumeMatch(resumeContent, jd);

  if (applicationId) {
    await prisma.application.update({
      where: { id: applicationId },
      data: { matchScore: result.score, matchRationale: result.rationale },
    });
  }

  return NextResponse.json(result);
}
