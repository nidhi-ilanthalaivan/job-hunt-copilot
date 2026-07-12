import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    "X-Title": "AI Job Hunt Copilot",
  },
});

/**
 * Score how well a resume matches a job description (0-100) with a short rationale.
 */
export async function scoreResumeMatch(
  resumeContent: string,
  jobDescription: string
): Promise<{ score: number; rationale: string }> {
  const completion = await openai.chat.completions.create({
    model: "openai/gpt-oss-20b:free",
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You are an expert technical recruiter. Compare a resume against a job description " +
          "and return ONLY a JSON object with this exact shape: " +
          '{"score": <integer 0-100>, "rationale": "<2-3 sentence explanation>", ' +
          '"missingSkills": ["skill1", "skill2"], "strengths": ["strength1", "strength2"]}. ' +
          "Score reflects how likely this candidate is to pass an initial resume screen for this role.",
      },
      {
        role: "user",
        content: `RESUME:\n${resumeContent}\n\n---\n\nJOB DESCRIPTION:\n${jobDescription}`,
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(raw);

  return {
    score: Math.max(0, Math.min(100, Number(parsed.score) || 0)),
    rationale: [
      parsed.rationale,
      parsed.strengths?.length ? `Strengths: ${parsed.strengths.join(", ")}.` : null,
      parsed.missingSkills?.length ? `Gaps: ${parsed.missingSkills.join(", ")}.` : null,
    ]
      .filter(Boolean)
      .join(" "),
  };
}

/**
 * Summarize a job-related email into a short summary + category + suggested next action.
 */
export async function summarizeEmail(params: {
  subject: string;
  from: string;
  body: string;
}): Promise<{ category: string; summary: string; suggestedAction: string; company?: string }> {
  const completion = await openai.chat.completions.create({
    model: "openai/gpt-oss-20b:free",
    temperature: 0.2,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You are a job-search assistant. Read a recruiting-related email and return ONLY a JSON object: " +
          '{"category": one of ["Recruiter Outreach","Application Confirmation","OA Invite","Interview Invite",' +
          '"Rejection","Offer","Follow-up Needed","Other"], "company": "<best-guess company name or empty string>", ' +
          '"summary": "<1-2 sentence plain-English summary>", ' +
          '"suggestedAction": "<one short actionable next step, or empty string if none needed>"}',
      },
      {
        role: "user",
        content: `FROM: ${params.from}\nSUBJECT: ${params.subject}\n\nBODY:\n${params.body}`,
      },
    ],
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(raw);

  return {
    category: parsed.category || "Other",
    summary: parsed.summary || "",
    suggestedAction: parsed.suggestedAction || "",
    company: parsed.company || undefined,
  };
}

export default openai;
