import { useCallback, useState } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { TabView, SceneMap, TabBar } from 'react-native-tab-view';
import { Button, Text, Snackbar } from 'react-native-paper';
import { useFocusEffect } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { ExerciseCard } from '@/components/workout/ExerciseCard';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { ErrorView } from '@/components/ui/ErrorView';
import { Screen } from '@/components/ui/Screen';
import {
  generateWorkoutPlan,
  getLatestWorkoutPlan,
  getWorkoutProgress,
  toggleSetComplete,
} from '@/lib/api/workouts';
import { WorkoutPlan, WorkoutProgress } from '@/lib/types/database';
import { DAY_LABELS } from '@/lib/constants';

const initialLayout = { width: Dimensions.get('window').width };

export default function WorkoutPlanScreen() {
  const { user } = useAuthStore();
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [progress, setProgress] = useState<WorkoutProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tabIndex, setTabIndex] = useState(0);

  const loadPlan = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const latest = await getLatestWorkoutPlan(user.id);
      setPlan(latest);
      if (latest) {
        const prog = await getWorkoutProgress(user.id, latest.id);
        setProgress(prog);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load plan');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadPlan();
    }, [loadPlan])
  );

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const newPlan = await generateWorkoutPlan();
      setPlan(newPlan);
      setProgress([]);
      setTabIndex(0);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to generate plan');
    } finally {
      setGenerating(false);
    }
  };

  const isSetComplete = (dayKey: string, exerciseId: string, setIndex: number) =>
    progress.some(
      (p) =>
        p.day_key === dayKey &&
        p.exercise_id === exerciseId &&
        p.set_index === setIndex &&
        p.completed
    );

  const handleToggleSet = async (
    dayKey: string,
    exerciseId: string,
    setIndex: number,
    completed: boolean
  ) => {
    if (!user || !plan) return;
    await toggleSetComplete({
      userId: user.id,
      planId: plan.id,
      dayKey,
      exerciseId,
      setIndex,
      completed,
    });
    const prog = await getWorkoutProgress(user.id, plan.id);
    setProgress(prog);
  };

  if (loading) return <LoadingScreen message="Loading workout plan..." />;
  if (error && !plan) return <ErrorView message={error} onRetry={loadPlan} />;

  if (!plan) {
    return (
      <Screen style={styles.empty}>
        <Text variant="headlineSmall" style={styles.emptyTitle}>
          No workout plan yet
        </Text>
        <Text variant="bodyMedium" style={styles.emptySub}>
          Generate a personalized weekly plan based on your profile.
        </Text>
        <Button mode="contained" onPress={handleGenerate} loading={generating}>
          Generate AI Plan
        </Button>
        <Snackbar visible={!!error} onDismiss={() => setError(null)}>
          {error}
        </Snackbar>
      </Screen>
    );
  }

  const days = plan.plan.days;
  const routes = days.map((d) => ({
    key: d.key,
    title: DAY_LABELS[d.key] ?? d.name,
  }));

  const renderScene = SceneMap(
    Object.fromEntries(
      days.map((day) => [
        day.key,
        () => (
          <View style={styles.dayContent}>
            <Text variant="titleLarge" style={styles.dayTitle}>
              {day.name}
            </Text>
            {day.exercises.map((exercise) => {
              const completedSets = new Set(
                exercise.sets
                  .map((_, i) => i)
                  .filter((i) => isSetComplete(day.key, exercise.id, i))
              );
              return (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  dayKey={day.key}
                  completedSets={completedSets}
                  onToggleSet={(setIndex, completed) =>
                    handleToggleSet(day.key, exercise.id, setIndex, completed)
                  }
                />
              );
            })}
          </View>
        ),
      ])
    )
  );

  return (
    <View style={styles.flex}>
      <View style={styles.header}>
        <Button mode="outlined" onPress={handleGenerate} loading={generating} compact>
          Regenerate
        </Button>
      </View>
      <TabView
        navigationState={{ index: tabIndex, routes }}
        renderScene={renderScene}
        onIndexChange={setTabIndex}
        initialLayout={initialLayout}
        renderTabBar={(props) => (
          <TabBar
            {...props}
            scrollEnabled
            style={styles.tabBar}
            indicatorStyle={styles.indicator}
          />
        )}
      />
      <Snackbar visible={!!error} onDismiss={() => setError(null)}>
        {error}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { padding: 12, alignItems: 'flex-end' },
  tabBar: { backgroundColor: 'transparent' },
  indicator: { backgroundColor: '#6C63FF' },
  dayContent: { padding: 16, paddingBottom: 100 },
  dayTitle: { marginBottom: 16, fontWeight: '700' },
  empty: { justifyContent: 'center', alignItems: 'center', gap: 16 },
  emptyTitle: { fontWeight: '700' },
  emptySub: { textAlign: 'center', opacity: 0.7, marginBottom: 16 },
});
