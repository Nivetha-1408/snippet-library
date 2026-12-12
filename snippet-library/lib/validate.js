// Shared by the browser form AND the API route, so both sides enforce the same rules.
export const LANGUAGES = ["JavaScript", "TypeScript", "Python", "SQL", "Bash", "HTML", "CSS", "Java", "Go", "C++", "C#", "PHP", "Ruby", "Rust", "JSON"];
export function validateSnippet(input) {
  const errors = {};
  const title = String(input?.title ?? "").trim();
  const language = String(input?.language ?? "").trim();
  const code = String(input?.code ?? "");
  const rawTags = Array.isArray(input?.tags) ? input.tags : String(input?.tags ?? "").split(",");
  const tags = [...new Set(rawTags.map((t) => String(t).trim().toLowerCase()).filter(Boolean))];

  if (title.length < 3 || title.length > 80) errors.title = "Title must be 3 to 80 characters.";
  if (!LANGUAGES.includes(language)) errors.language = "Choose a language from the list.";
  if (!code.trim()) errors.code = "Code cannot be empty.";
  else if (code.length > 5000) errors.code = "Code must be 5000 characters or fewer.";
  if (tags.length > 5) errors.tags = "Use at most 5 tags.";
  else if (tags.some((t) => !/^[a-z0-9-]{1,20}$/.test(t)))
    errors.tags = "Tags: letters, numbers and hyphens only, up to 20 characters each.";

  return { ok: Object.keys(errors).length === 0, errors, value: { title, language, code, tags } };
}
