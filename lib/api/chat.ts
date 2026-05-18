import { supabase } from '@/lib/supabase';
import { ChatMessage, WorkoutPlanData } from '@/lib/types/database';

export async function getMessages(matchId: string): Promise<ChatMessage[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('match_id', matchId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data ?? []) as ChatMessage[];
}

export async function sendTextMessage(matchId: string, senderId: string, content: string) {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      match_id: matchId,
      sender_id: senderId,
      content,
      message_type: 'text',
    })
    .select()
    .single();

  if (error) throw error;
  return data as ChatMessage;
}

export async function sendWorkoutPlanMessage(
  matchId: string,
  senderId: string,
  plan: WorkoutPlanData,
  planId: string
) {
  const preview = plan.days.map((d) => d.name).join(', ');
  const { data, error } = await supabase
    .from('messages')
    .insert({
      match_id: matchId,
      sender_id: senderId,
      message_type: 'workout_plan',
      content: `Shared workout plan: ${preview}`,
      payload: { planId, plan, preview },
    })
    .select()
    .single();

  if (error) throw error;
  return data as ChatMessage;
}

export function subscribeToMessages(
  matchId: string,
  onMessage: (message: ChatMessage) => void
) {
  const channel = supabase
    .channel(`match:${matchId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `match_id=eq.${matchId}`,
      },
      (payload) => {
        onMessage(payload.new as ChatMessage);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
