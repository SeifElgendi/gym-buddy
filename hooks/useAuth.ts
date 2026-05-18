import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { isSupabaseConfigured } from '@/lib/config';
import { useAuthStore } from '@/store/authStore';
import { UserProfile } from '@/lib/types/database';

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('fetchUserProfile', error);
    return null;
  }
  return data as UserProfile | null;
}

export async function ensureUserProfile(userId: string): Promise<UserProfile | null> {
  let profile = await fetchUserProfile(userId);
  if (!profile) {
    const { data, error } = await supabase
      .from('user_profiles')
      .insert({ id: userId, onboarding_step: 0, onboarding_completed: false })
      .select()
      .single();
    if (error) {
      console.error('ensureUserProfile', error);
      return null;
    }
    profile = data as UserProfile;
  }
  return profile;
}

export function useAuthInit() {
  const { setSession, setProfile, setLoading, reset } = useAuthStore();

  useEffect(() => {
    let mounted = true;

    const finishLoading = () => {
      if (mounted) setLoading(false);
    };

    const init = async () => {
      setLoading(true);

      if (!isSupabaseConfigured()) {
        reset();
        return;
      }

      try {
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) throw error;
        if (!mounted) return;

        setSession(session);
        if (session?.user) {
          const profile = await ensureUserProfile(session.user.id);
          if (mounted) setProfile(profile);
        } else {
          reset();
          return;
        }
      } catch (error) {
        console.error('Auth init failed:', error);
        if (mounted) reset();
      } finally {
        finishLoading();
      }
    };

    init();

    if (!isSupabaseConfigured()) {
      return;
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;

      try {
        setSession(session);
        if (session?.user) {
          const profile = await ensureUserProfile(session.user.id);
          if (mounted) setProfile(profile);
        } else {
          reset();
        }
      } catch (error) {
        console.error('Auth state change failed:', error);
        if (mounted) reset();
      } finally {
        finishLoading();
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [reset, setLoading, setProfile, setSession]);
}
