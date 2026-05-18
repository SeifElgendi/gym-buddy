export type WeeklySchedule = Record<
  'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun',
  boolean
>;

export interface UserProfile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  fitness_goal: string | null;
  sport_type: string | null;
  equipment: string[] | null;
  weekly_schedule: WeeklySchedule | null;
  gym_name: string | null;
  gym_location: string | null;
  onboarding_step: number;
  onboarding_completed: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface WorkoutSet {
  reps: number;
  restSeconds: number;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  sets: WorkoutSet[];
}

export interface WorkoutDay {
  key: string;
  name: string;
  exercises: WorkoutExercise[];
}

export interface WorkoutPlanData {
  days: WorkoutDay[];
}

export interface WorkoutPlan {
  id: string;
  user_id: string;
  plan: WorkoutPlanData;
  created_at: string;
}

export interface WorkoutProgress {
  id: string;
  user_id: string;
  plan_id: string;
  day_key: string;
  exercise_id: string;
  set_index: number;
  completed: boolean;
  completed_at: string | null;
}

export interface Swipe {
  id: string;
  swiper_id: string;
  swiped_id: string;
  direction: 'like' | 'pass';
  created_at: string;
}

export interface Match {
  id: string;
  user_a: string;
  user_b: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  match_id: string;
  sender_id: string;
  content: string | null;
  payload: Record<string, unknown> | null;
  message_type: 'text' | 'workout_plan';
  created_at: string;
}

export interface DiscoverProfile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  sport_type: string | null;
  gym_name: string | null;
  gym_location: string | null;
  weekly_schedule: WeeklySchedule | null;
  fitness_goal: string | null;
}
