import {
  createClient,
  type SupabaseClientOptions,
} from '@supabase/supabase-js';
import type { Database } from './database.types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    'Missing Supabase env vars. Copy .env.example to .env and fill in ' +
      'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
  );
}

// Shared factory so every Khaos client reads the env vars (and gets the
// missing-env check above) in one place. `headers`/`options` let a caller
// (tools.ts's assistant client) layer on its own global headers and auth
// config instead of duplicating the createClient() call.
export function createKhaosClient(options?: SupabaseClientOptions<'public'>) {
  return createClient<Database>(supabaseUrl, supabaseAnonKey, options);
}

export const supabase = createKhaosClient();
