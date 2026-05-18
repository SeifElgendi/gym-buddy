import Constants from 'expo-constants';

const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL ??
  (Constants.expoConfig?.extra?.supabaseUrl as string | undefined);
const supabaseAnonKey =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ??
  (Constants.expoConfig?.extra?.supabaseAnonKey as string | undefined);

const PLACEHOLDER_URL = 'your-project.supabase.co';
const PLACEHOLDER_KEY = 'your-anon-key';

export function getSupabaseConfig() {
  return { supabaseUrl, supabaseAnonKey };
}

export function isSupabaseConfigured(): boolean {
  return (
    !!supabaseUrl &&
    !!supabaseAnonKey &&
    !supabaseUrl.includes(PLACEHOLDER_URL) &&
    supabaseAnonKey !== PLACEHOLDER_KEY
  );
}

export function getSupabaseSetupMessage(): string {
  if (isSupabaseConfigured()) return '';
  return 'Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to your .env file, then restart Expo.';
}
