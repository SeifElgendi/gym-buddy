import { supabase } from '@/lib/supabase';
import { UserProfile, WeeklySchedule } from '@/lib/types/database';

export type OnboardingUpdate = Partial<
  Pick<
    UserProfile,
    | 'fitness_goal'
    | 'sport_type'
    | 'equipment'
    | 'weekly_schedule'
    | 'gym_name'
    | 'gym_location'
    | 'display_name'
    | 'onboarding_step'
    | 'onboarding_completed'
  >
>;

export async function updateOnboardingStep(
  userId: string,
  step: number,
  fields: OnboardingUpdate
) {
  const { data, error } = await supabase
    .from('user_profiles')
    .upsert({
      id: userId,
      ...fields,
      onboarding_step: step,
      onboarding_completed: step >= 5,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data as UserProfile;
}

export async function getDiscoverProfiles(userId: string) {
  const { data: swiped } = await supabase
    .from('swipes')
    .select('swiped_id')
    .eq('swiper_id', userId);

  const swipedSet = new Set((swiped ?? []).map((s) => s.swiped_id));

  const { data, error } = await supabase
    .from('user_profiles')
    .select(
      'id, display_name, avatar_url, sport_type, gym_name, gym_location, weekly_schedule, fitness_goal'
    )
    .eq('onboarding_completed', true)
    .neq('id', userId)
    .limit(50);

  if (error) throw error;
  return (data ?? []).filter((p) => !swipedSet.has(p.id)).slice(0, 20);
}

export async function updateProfile(userId: string, fields: Partial<UserProfile>) {
  const { data, error } = await supabase
    .from('user_profiles')
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data as UserProfile;
}

export function defaultWeeklySchedule(): WeeklySchedule {
  return {
    mon: false,
    tue: false,
    wed: false,
    thu: false,
    fri: false,
    sat: false,
    sun: false,
  };
}
