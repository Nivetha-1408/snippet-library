import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { LANGUAGES, validateSnippet } from "@/lib/validate";

export const dynamic = "force-dynamic";

// GET /api/snippets?language=Python&q=csv
export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const language = sp.get("language") || "";
  const q = (sp.get("q") || "").trim().slice(0, 50);
  if (language && !LANGUAGES.includes(language))
    return NextResponse.json({ error: "Unknown language." }, { status: 400 });
  try {
    return NextResponse.json({ snippets: await (await db()).list({ language, q }) });
  } catch (e) {
    return NextResponse.json({ error: "Could not load snippets.", detail: String(e.message) }, { status: 500 });
  }
}

// POST /api/snippets  (server-side validation)
export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON." }, { status: 400 }); }
  const { ok, errors, value } = validateSnippet(body);
  if (!ok) return NextResponse.json({ errors }, { status: 422 });
  try {
    return NextResponse.json({ snippet: await (await db()).create(value) }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: "Could not save the snippet.", detail: String(e.message) }, { status: 500 });
  }
}