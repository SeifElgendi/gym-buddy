import { supabase } from '@/lib/supabase';
import { Match } from '@/lib/types/database';

export async function recordSwipe(
  swiperId: string,
  swipedId: string,
  direction: 'like' | 'pass'
) {
  const { error } = await supabase.from('swipes').insert({
    swiper_id: swiperId,
    swiped_id: swipedId,
    direction,
  });
  if (error) throw error;
}

export async function getMatches(userId: string) {
  const { data, error } = await supabase
    .from('matches')
    .select('*')
    .or(`user_a.eq.${userId},user_b.eq.${userId}`)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Match[];
}

export async function getMatchPartnerProfile(match: Match, userId: string) {
  const partnerId = match.user_a === userId ? match.user_b : match.user_a;
  const { data, error } = await supabase
    .from('user_profiles')
    .select('id, display_name, avatar_url, sport_type, gym_name')
    .eq('id', partnerId)
    .single();

  if (error) throw error;
  return data;
}
