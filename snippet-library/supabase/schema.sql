-- Run once in Supabase: SQL Editor > New query > paste > Run.
create table if not exists snippets (
  id bigint generated always as identity primary key,
  title text not null,
  language text not null,
  code text not null,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);
-- Only the server (service key) reads/writes; the browser never talks to the database.
alter table snippets enable row level security;

insert into snippets (title, language, code, tags) values
 ('Debounce a function', 'JavaScript', E'function debounce(fn, ms = 300) {\n  let t;\n  return (...args) => {\n    clearTimeout(t);\n    t = setTimeout(() => fn(...args), ms);\n  };\n}', '{utility,performance}'),
 ('Read a CSV with pandas', 'Python', E'import pandas as pd\n\ndf = pd.read_csv(''orders.csv'')\nprint(df.head())', '{data,csv}'),
 ('Top 5 customers by revenue', 'SQL', E'SELECT customer_id, SUM(total) AS revenue\nFROM orders\nGROUP BY customer_id\nORDER BY revenue DESC\nLIMIT 5;', '{report}'),
 ('Find large files', 'Bash', 'find . -type f -size +50M -exec ls -lh {} \;', '{disk,cleanup}'),
 ('Center a div with grid', 'CSS', E'.center {\n  display: grid;\n  place-items: center;\n  min-height: 100vh;\n}', '{layout}');
