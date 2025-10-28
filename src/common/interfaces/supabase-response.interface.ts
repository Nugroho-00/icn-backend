import { PostgrestError } from '@supabase/supabase-js';

export interface SupabaseResponse<T> {
  data: T | null;
  error: PostgrestError | null;
  count?: number | null;
  status?: number;
  statusText?: string;
}

export interface SupabaseAuthResponse<T> {
  data: T;
  error: Error | null;
}
