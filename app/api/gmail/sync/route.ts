import { NextResponse } from "next/server";
import { fetchRecentJobEmails } from "@/lib/gmail";
import { summarizeEmail } from "@/lib/openai";
import { prisma } from "@/lib/prisma";
import { getOrCreateDemoUser } from "@/lib/utils";

export async function POST() {
  const user = await getOrCreateDemoUser();

  if (!user.gmailConnected || !user.gmailRefreshToken) {
    return NextResponse.json(
      { error: "Gmail not connected. Visit /api/gmail/auth first." },
      { status: 400 }
    );
  }

  const emails = await fetchRecentJobEmails(user.gmailRefreshToken);
  const applications = await prisma.application.findMany({ where: { userId: user.id } });

  let created = 0;
  let skipped = 0;

  for (const email of emails) {
    const exists = await prisma.emailSummary.findUnique({
      where: { gmailMessageId: email.id },
    });
    if (exists) {
      skipped++;
      continue;
    }

    const { category, summary, suggestedAction, company } = await summarizeEmail({
      subject: email.subject,
      from: email.from,
      body: email.body || email.snippet,
    });

    // Best-effort match to an existing application by company name appearing
    // in the sender address, subject line, or the model's company guess.
    const matched = applications.find((app) => {
      const needle = app.company.toLowerCase();
      return (
        email.from.toLowerCase().includes(needle) ||
        email.subject.toLowerCase().includes(needle) ||
        (company && company.toLowerCase().includes(needle))
      );
    });

    await prisma.emailSummary.create({
      data: {
        applicationId: matched?.id,
        gmailMessageId: email.id,
        fromAddress: email.from,
        subject: email.subject,
        receivedAt: email.receivedAt,
        category,
        summary,
        suggestedAction,
        rawSnippet: email.snippet,
      },
    });

    created++;
  }

  return NextResponse.json({ created, skipped, total: emails.length });
}
