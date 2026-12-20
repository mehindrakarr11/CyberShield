// Supabase connection settings come from .env.local (never committed to Git).
// Both values are PUBLIC by design: the database's Row Level Security protects the data.
// The privileged "service role" key must NEVER be used in this project (NFR-SEC-03).
export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseEnv() !== null;
}
