// Local driver: a SQLite file at ./data/snippets.db, created and seeded on first use.
import fs from "node:fs";
import path from "node:path";

const SEED = [
  ["Debounce a function", "JavaScript", "function debounce(fn, ms = 300) {\n  let t;\n  return (...args) => {\n    clearTimeout(t);\n    t = setTimeout(() => fn(...args), ms);\n  };\n}", ["utility", "performance"]],
  ["Read a CSV with pandas", "Python", "import pandas as pd\n\ndf = pd.read_csv('orders.csv')\nprint(df.head())", ["data", "csv"]],
  ["Top 5 customers by revenue", "SQL", "SELECT customer_id, SUM(total) AS revenue\nFROM orders\nGROUP BY customer_id\nORDER BY revenue DESC\nLIMIT 5;", ["report"]],
  ["Find large files", "Bash", "find . -type f -size +50M -exec ls -lh {} \\;", ["disk", "cleanup"]],
  ["Center a div with grid", "CSS", ".center {\n  display: grid;\n  place-items: center;\n  min-height: 100vh;\n}", ["layout"]],
];

let db;
async function getDb() {
  if (db) return db;
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
  fs.mkdirSync(path.join(process.cwd(), "data"), { recursive: true });
  db = new DatabaseSync(path.join(process.cwd(), "data", "snippets.db"));
  db.exec(`CREATE TABLE IF NOT EXISTS snippets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL, language TEXT NOT NULL, code TEXT NOT NULL,
    tags TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL DEFAULT (datetime('now')))`);
  if (db.prepare("SELECT COUNT(*) AS n FROM snippets").get().n === 0) {
    const ins = db.prepare("INSERT INTO snippets (title, language, code, tags) VALUES (?, ?, ?, ?)");
    SEED.forEach(([t, l, c, tags]) => ins.run(t, l, c, JSON.stringify(tags)));
  }
  return db;
}

const out = (r) => ({ ...r, tags: JSON.parse(r.tags) });

export async function list({ language, q }) {
  const d = await getDb();
  const rows = d
    .prepare("SELECT * FROM snippets WHERE (? = '' OR language = ?) AND (? = '' OR title LIKE '%' || ? || '%' OR tags LIKE '%' || ? || '%') ORDER BY id DESC")
    .all(language, language, q, q, q);
  return rows.map(out);
}
export async function create(s) {
  const d = await getDb();
  const r = d.prepare("INSERT INTO snippets (title, language, code, tags) VALUES (?, ?, ?, ?)").run(s.title, s.language, s.code, JSON.stringify(s.tags));
  return out(d.prepare("SELECT * FROM snippets WHERE id = ?").get(Number(r.lastInsertRowid)));
}
export async function remove(id) {
  const d = await getDb();
  return d.prepare("DELETE FROM snippets WHERE id = ?").run(id).changes > 0;
}