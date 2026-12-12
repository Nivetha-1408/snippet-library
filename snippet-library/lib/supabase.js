// Hosted driver: talks to Supabase's REST API (PostgREST) with plain fetch. Server-side only.
const base = () => `${process.env.SUPABASE_URL}/rest/v1/snippets`;
const headers = () => ({
  apikey: process.env.SUPABASE_SERVICE_KEY,
  Authorization: `Bearer ${process.env.SUPABASE_SERVICE_KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=representation",
});

async function call(url, init = {}) {
  const res = await fetch(url, { ...init, headers: headers(), cache: "no-store" });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
  return res.json();
}

export async function list({ language, q }) {
  const p = new URLSearchParams({ select: "*", order: "id.desc" });
  if (language) p.set("language", `eq.${language}`);
  if (q) p.set("title", `ilike.*${q.replace(/[*,()%]/g, " ")}*`);
  return call(`${base()}?${p}`);
}
export async function create(s) {
  const rows = await call(base(), { method: "POST", body: JSON.stringify(s) });
  return rows[0];
}
export async function remove(id) {
  const rows = await call(`${base()}?id=eq.${id}`, { method: "DELETE" });
  return rows.length > 0;
}
