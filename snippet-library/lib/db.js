// Picks the storage driver: Supabase when configured, otherwise local SQLite.
const useSupabase = Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY);
export const db = () => (useSupabase ? import("./supabase.js") : import("./sqlite.js"));
