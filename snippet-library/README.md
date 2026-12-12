# Snippet Library (Assessment FS-016)

Standalone prototype for a fictional client: **save tagged code snippets and search by language.**
All records are synthetic. No real credentials or personal data.

## Stack
- **Frontend:** Next.js 15 (React 19, App Router)
- **Backend:** Next.js API routes (Node)
- **Database:** SQLite locally (`better-sqlite3`), Supabase Postgres when deployed
- **Hosting:** Vercel

## Project structure
```
app/page.js                   UI: form, language chips, search, snippet list
app/layout.js, globals.css    Layout and styles
app/api/snippets/route.js     GET (list/search) and POST (create)
app/api/snippets/[id]/route.js DELETE
lib/validate.js               Validation shared by browser and server
lib/db.js                     Chooses the storage driver
lib/sqlite.js                 Local SQLite driver (auto-creates and seeds)
lib/supabase.js               Supabase driver (REST, server-side only)
supabase/schema.sql           Table and seed data for Supabase
```

## User journey
1. Open the page and see the seeded snippets.
2. Fill the form (title, language, code, tags) and press **Save snippet**.
3. Invalid input is rejected in the browser and again on the server.
4. Click a language chip or type in the search box to filter.
5. Copy or delete a snippet. Refresh keeps all records.

## API
| Method | Route | Purpose |
|---|---|---|
| GET | `/api/snippets?language=Python&q=csv` | List and filter |
| POST | `/api/snippets` | Create (422 with field errors if invalid) |
| DELETE | `/api/snippets/:id` | Delete |

Validation: title 3 to 80 chars, language from a fixed list, code 1 to 5000 chars, up to 5 tags (letters, numbers, hyphens).

## Run locally
```bash
npm install
npm run dev        # http://localhost:3000
```
No setup needed. A SQLite file is created in `./data` and seeded on first run.

## Deploy (Vercel + Supabase)
1. Create a free project at supabase.com. In **SQL Editor**, run `supabase/schema.sql`.
2. In Supabase **Project Settings > API**, copy the Project URL and the `service_role` key.
3. Push this folder to a public GitHub repo.
4. On vercel.com choose **Add New > Project**, import the repo, and add environment variables
   `SUPABASE_URL` and `SUPABASE_SERVICE_KEY`. Deploy.
5. Open the `.vercel.app` URL in a private window to confirm it works without login.

The service key stays on the server (API routes only) and is never sent to the browser.

## Acceptance checks
- Save a snippet from UI to storage: yes
- Search by language: yes
- Refresh keeps records: yes
- Invalid input rejected (client and server): yes
- Empty state: filter by a language with no snippets, or delete everything
- No real credentials or personal data: yes
