import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getOrCreateDemoUser } from "@/lib/utils";

export async function GET() {
  const user = await getOrCreateDemoUser();
  const resumes = await prisma.resumeVersion.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ resumes });
}

export async function POST(req: NextRequest) {
  const user = await getOrCreateDemoUser();
  const { name, content, fileUrl, isDefault } = await req.json();

  if (!name || !content) {
    return NextResponse.json({ error: "name and content are required" }, { status: 400 });
  }

  if (isDefault) {
    await prisma.resumeVersion.updateMany({
      where: { userId: user.id },
      data: { isDefault: false },
    });
  }

  const resume = await prisma.resumeVersion.create({
    data: { userId: user.id, name, content, fileUrl, isDefault: !!isDefault },
  });

  return NextResponse.json({ resume }, { status: 201 });
}
