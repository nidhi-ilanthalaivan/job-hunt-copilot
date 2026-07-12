import { google } from "googleapis";

export function getOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

/** Step 1: build the URL the user visits to grant Gmail read access. */
export function getAuthUrl() {
  const oauth2Client = getOAuthClient();
  return oauth2Client.generateAuthUrl({
    access_type: "offline", // required to get a refresh_token
    prompt: "consent",
    scope: ["https://www.googleapis.com/auth/gmail.readonly"],
  });
}

/** Step 2: exchange the ?code= from the OAuth redirect for tokens. */
export async function exchangeCodeForTokens(code: string) {
  const oauth2Client = getOAuthClient();
  const { tokens } = await oauth2Client.getToken(code);
  return tokens; // contains refresh_token (save it), access_token, expiry_date
}

function getGmailClient(refreshToken: string) {
  const oauth2Client = getOAuthClient();
  oauth2Client.setCredentials({ refresh_token: refreshToken });
  return google.gmail({ version: "v1", auth: oauth2Client });
}

/**
 * Pulls recent messages matching a job-search-flavored query and returns
 * normalized { id, from, subject, receivedAt, body } objects.
 */
export async function fetchRecentJobEmails(refreshToken: string, maxResults = 25) {
  const gmail = getGmailClient(refreshToken);

  // Tune this query to match how recruiters/ATS systems email you.
  const query =
    '(subject:(application OR interview OR "online assessment" OR offer OR recruiter OR "next steps") ' +
    'OR from:(greenhouse.io OR lever.co OR workday.com OR myworkday.com OR ashbyhq.com))';

  const list = await gmail.users.messages.list({
    userId: "me",
    q: query,
    maxResults,
  });

  const messages = list.data.messages ?? [];

  const results = [];
  for (const m of messages) {
    if (!m.id) continue;
    const msg = await gmail.users.messages.get({
      userId: "me",
      id: m.id,
      format: "full",
    });

    const headers = msg.data.payload?.headers ?? [];
    const from = headers.find((h) => h.name === "From")?.value ?? "";
    const subject = headers.find((h) => h.name === "Subject")?.value ?? "";
    const dateHeader = headers.find((h) => h.name === "Date")?.value;

    results.push({
      id: m.id,
      from,
      subject,
      receivedAt: dateHeader ? new Date(dateHeader) : new Date(),
      body: extractPlainText(msg.data.payload),
      snippet: msg.data.snippet ?? "",
    });
  }

  return results;
}

function extractPlainText(payload: any): string {
  if (!payload) return "";

  if (payload.mimeType === "text/plain" && payload.body?.data) {
    return Buffer.from(payload.body.data, "base64").toString("utf-8");
  }

  if (payload.parts) {
    for (const part of payload.parts) {
      const text = extractPlainText(part);
      if (text) return text;
    }
  }

  // Fallback: strip HTML tags crudely if only HTML part exists
  if (payload.mimeType === "text/html" && payload.body?.data) {
    const html = Buffer.from(payload.body.data, "base64").toString("utf-8");
    return html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }

  return "";
}
