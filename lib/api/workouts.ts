import { supabase } from '@/lib/supabase';
import { WorkoutPlan, WorkoutProgress } from '@/lib/types/database';

export async function getLatestWorkoutPlan(userId: string): Promise<WorkoutPlan | null> {
  const { data, error } = await supabase
    .from('workout_plans')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data as WorkoutPlan | null;
}

export async function generateWorkoutPlan(): Promise<WorkoutPlan> {
  const { data, error } = await supabase.functions.invoke('generate-plan', {
    method: 'POST',
  });

  if (error) throw error;
  if (data?.error) throw new Error(data.error);
  return data as WorkoutPlan;
}

export async function getWorkoutProgress(
  userId: string,
  planId: string
): Promise<WorkoutProgress[]> {
  const { data, error } = await supabase
    .from('workout_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('plan_id', planId);

  if (error) throw error;
  return (data ?? []) as WorkoutProgress[];
}

export async function toggleSetComplete(params: {
  userId: string;
  planId: string;
  dayKey: string;
  exerciseId: string;
  setIndex: number;
  completed: boolean;
}) {
  const { error } = await supabase.from('workout_progress').upsert(
    {
      user_id: params.userId,
      plan_id: params.planId,
      day_key: params.dayKey,
      exercise_id: params.exerciseId,
      set_index: params.setIndex,
      completed: params.completed,
      completed_at: params.completed ? new Date().toISOString() : null,
    },
    { onConflict: 'user_id,plan_id,day_key,exercise_id,set_index' }
  );

  if (error) throw error;
}
