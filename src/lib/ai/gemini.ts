import { z } from "zod";

export type AiResult<T> = { ok: true; data: T } | { ok: false };

/**
 * Calls Gemini from the server only. Asks for JSON, parses it and validates it with Zod.
 * Never throws: any failure (missing key, timeout, bad JSON, schema mismatch) returns { ok: false }
 * so callers can show a fallback. The key is read from the environment and never logged.
 */
export async function generateJson<T>(opts: { system: string; prompt: string; schema: z.ZodType<T>; timeoutMs?: number }): Promise<AiResult<T>> {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!key || !model) return { ok: false };
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), opts.timeoutMs ?? 15000);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      signal: ac.signal,
      headers: { "x-goog-api-key": key, "content-type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: opts.system }] },
        contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.3 },
      }),
    });
    if (!res.ok) { console.error("gemini http", res.status); return { ok: false }; }
    const json = await res.json();
    const text: string | undefined = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return { ok: false };
    const parsed = opts.schema.safeParse(JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, "")));
    return parsed.success ? { ok: true, data: parsed.data } : { ok: false };
  } catch (e) {
    console.error("gemini failed", e instanceof Error ? e.name : "error");
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}
