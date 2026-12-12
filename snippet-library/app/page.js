"use client";
import { useCallback, useEffect, useState } from "react";
import { LANGUAGES, validateSnippet } from "@/lib/validate";

const EMPTY = { title: "", language: "JavaScript", code: "", tags: "" };

export default function Home() {
  const [snippets, setSnippets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [language, setLanguage] = useState("");
  const [q, setQ] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setApiError("");
    try {
      const params = new URLSearchParams({ language, q });
      const res = await fetch(`/api/snippets?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed.");
      setSnippets(data.snippets);
    } catch (e) {
      setApiError(e.message);
    } finally {
      setLoading(false);
    }
  }, [language, q]);

  useEffect(() => {
    const t = setTimeout(load, 200); // small delay while typing in the search box
    return () => clearTimeout(t);
  }, [load]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setSaved("");
    const check = validateSnippet(form); // client-side validation
    setErrors(check.errors);
    if (!check.ok) return;
    setSaving(true);
    try {
      const res = await fetch("/api/snippets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(check.value),
      });
      const data = await res.json();
      if (res.status === 422) return setErrors(data.errors); // server-side validation
      if (!res.ok) throw new Error(data.error);
      setForm(EMPTY);
      setSaved("Snippet saved.");
      load();
    } catch (e) {
      setApiError(e.message || "Could not save the snippet.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this snippet?")) return;
    const res = await fetch(`/api/snippets/${id}`, { method: "DELETE" });
    if (res.ok) load();
    else setApiError("Could not delete the snippet.");
  }

  return (
    <main className="wrap">
      <div className="top">
        <h1>Snippet Library</h1>
        <p>Save tagged code snippets and find them by language.</p>
      </div>
      <div className="layout">
        <form className="panel" onSubmit={save} noValidate>
          <h2>Save a snippet</h2>
          <label htmlFor="title">Title</label>
          <input id="title" value={form.title} onChange={set("title")} maxLength={80} aria-invalid={!!errors.title} />
          {errors.title && <p className="err">{errors.title}</p>}

          <label htmlFor="language">Language</label>
          <select id="language" value={form.language} onChange={set("language")}>
            {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
          </select>
          {errors.language && <p className="err">{errors.language}</p>}

          <label htmlFor="code">Code</label>
          <textarea id="code" value={form.code} onChange={set("code")} spellCheck={false} aria-invalid={!!errors.code} />
          {errors.code && <p className="err">{errors.code}</p>}

          <label htmlFor="tags">Tags</label>
          <input id="tags" value={form.tags} onChange={set("tags")} placeholder="api, auth, helper" />
          <p className="hint">Separate with commas. Up to 5 tags.</p>
          {errors.tags && <p className="err">{errors.tags}</p>}

          <button className="primary" disabled={saving}>{saving ? "Saving…" : "Save snippet"}</button>
          {saved && <p className="ok" role="status">{saved}</p>}
        </form>

        <section>
          <div className="panel">
            <h2>Search</h2>
            <label htmlFor="q" className="sr" style={{ marginTop: 0 }}>Search by title or tag</label>
            <input id="q" type="search" placeholder="Search by title or tag" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="chips" role="group" aria-label="Filter by language">
              {["", ...LANGUAGES].map((l) => (
                <button key={l || "all"} type="button" className="chip" aria-pressed={language === l} onClick={() => setLanguage(l)}>
                  {l || "All languages"}
                </button>
              ))}
            </div>
          </div>

          {apiError && <div className="banner" role="alert" style={{ marginTop: 14 }}>{apiError}</div>}
          {loading && <p className="empty">Loading snippets…</p>}
          {!loading && !apiError && snippets.length === 0 && (
            <div className="panel empty card">
              {language || q ? "No snippets match. Clear the filter or search to see everything." : "No snippets yet. Save your first one using the form."}
            </div>
          )}
          {snippets.map((s) => (
            <article className="panel card" key={s.id}>
              <header>
                <h3>{s.title}</h3>
                <span className="lang">{s.language}</span>
              </header>
              <pre><code>{s.code}</code></pre>
              <div className="actions">
                <div className="tags">{s.tags.map((t) => <span className="tag" key={t}>{t}</span>)}</div>
                <button type="button" onClick={() => navigator.clipboard?.writeText(s.code)}>Copy</button>
                <button type="button" className="danger" onClick={() => remove(s.id)}>Delete</button>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
