import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface WorkoutSet {
  reps: number;
  restSeconds: number;
}

interface WorkoutExercise {
  id: string;
  name: string;
  sets: WorkoutSet[];
}

interface WorkoutDay {
  key: string;
  name: string;
  exercises: WorkoutExercise[];
}

function buildFallbackPlan(profile: Record<string, unknown>) {
  const goal = (profile.fitness_goal as string) ?? 'general fitness';
  const equipment = (profile.equipment as string[]) ?? ['Bodyweight only'];
  const hasWeights = equipment.some((e) =>
    ['Dumbbells', 'Barbell', 'Kettlebells'].includes(e)
  );

  const exercisePool = hasWeights
    ? ['Squats', 'Bench Press', 'Deadlift', 'Rows', 'Overhead Press']
    : ['Push-ups', 'Squats', 'Lunges', 'Plank', 'Burpees'];

  const days: WorkoutDay[] = [
    'monday',
    'tuesday',
    'wednesday',
    'thursday',
    'friday',
    'saturday',
    'sunday',
  ].map((key, i) => ({
    key,
    name: `${key.charAt(0).toUpperCase()}${key.slice(1)} — ${goal}`,
    exercises:
      i % 2 === 0
        ? exercisePool.slice(0, 3).map((name, j) => ({
            id: `${key}-ex-${j}`,
            name,
            sets: [
              { reps: 10, restSeconds: 60 },
              { reps: 10, restSeconds: 60 },
              { reps: 8, restSeconds: 90 },
            ],
          }))
        : [
            {
              id: `${key}-active`,
              name: 'Active recovery',
              sets: [{ reps: 20, restSeconds: 30 }],
            },
          ],
  }));

  return { days };
}

async function generateWithAnthropic(profile: Record<string, unknown>) {
  const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
  if (!apiKey) return null;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: `You are a fitness coach. Generate a 7-day workout plan as valid JSON only (no markdown).
Profile: ${JSON.stringify(profile)}
Schema:
{
  "days": [
    {
      "key": "monday",
      "name": "Monday — Upper Body",
      "exercises": [
        {
          "id": "unique-id",
          "name": "Exercise name",
          "sets": [{ "reps": 10, "restSeconds": 60 }]
        }
      ]
    }
  ]
}
Include all 7 days: monday through sunday. Match equipment and goals.`,
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    console.error('Anthropic error', err);
    return null;
  }

  const data = await response.json();
  const text = data.content?.[0]?.text ?? '';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) return null;
  return JSON.parse(jsonMatch[0]);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing authorization' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) {
      return new Response(JSON.stringify({ error: 'Profile not found' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let plan = await generateWithAnthropic(profile);
    if (!plan) {
      plan = buildFallbackPlan(profile);
    }

    const { data: saved, error: saveError } = await supabase
      .from('workout_plans')
      .insert({ user_id: user.id, plan })
      .select()
      .single();

    if (saveError) {
      return new Response(JSON.stringify({ error: saveError.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify(saved), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : 'Unknown error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
