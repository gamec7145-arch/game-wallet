// Supabase client.
// If NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are set,
// the app uses Supabase Auth + Postgres tables (see supabase/schema.sql).
// If they are missing/empty, the app runs in Demo Mode using localStorage
// (see src/lib/store.js) so it can be tested immediately with no setup.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey)
  : null;
