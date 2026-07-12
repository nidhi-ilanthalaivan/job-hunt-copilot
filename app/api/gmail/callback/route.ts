import { NextRequest, NextResponse } from "next/server";
import { exchangeCodeForTokens } from "@/lib/gmail";
import { prisma } from "@/lib/prisma";
import { getOrCreateDemoUser } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");

  if (!code) {
    return NextResponse.json({ error: "Missing ?code from Google" }, { status: 400 });
  }

  const tokens = await exchangeCodeForTokens(code);

  if (!tokens.refresh_token) {
    // Google only sends a refresh_token the first time you consent.
    // If this happens on a re-auth, revoke access in your Google Account
    // security settings and try again to force a fresh consent screen.
    return NextResponse.json(
      { error: "No refresh_token returned. Revoke prior access and try again." },
      { status: 400 }
    );
  }

  const user = await getOrCreateDemoUser();
  await prisma.user.update({
    where: { id: user.id },
    data: { gmailRefreshToken: tokens.refresh_token, gmailConnected: true },
  });

  return NextResponse.redirect(new URL("/dashboard?gmail=connected", req.url));
}
