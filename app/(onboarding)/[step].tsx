import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import {
  Button,
  Chip,
  ProgressBar,
  Text,
  TextInput,
  Snackbar,
} from 'react-native-paper';
import { useAuthStore } from '@/store/authStore';
import {
  EQUIPMENT_OPTIONS,
  FITNESS_GOALS,
  ONBOARDING_STEPS,
  SPORT_TYPES,
  WEEKDAYS,
} from '@/lib/constants';
import { defaultWeeklySchedule, updateOnboardingStep } from '@/lib/api/profiles';
import { WeeklySchedule } from '@/lib/types/database';
import { Screen } from '@/components/ui/Screen';

export default function OnboardingStepScreen() {
  const { step: stepParam } = useLocalSearchParams<{ step: string }>();
  const step = Math.min(5, Math.max(1, parseInt(stepParam ?? '1', 10)));
  const { user, profile, setProfile } = useAuthStore();

  const [fitnessGoal, setFitnessGoal] = useState(profile?.fitness_goal ?? '');
  const [sportType, setSportType] = useState(profile?.sport_type ?? '');
  const [equipment, setEquipment] = useState<string[]>(profile?.equipment ?? []);
  const [schedule, setSchedule] = useState<WeeklySchedule>(
    profile?.weekly_schedule ?? defaultWeeklySchedule()
  );
  const [gymName, setGymName] = useState(profile?.gym_name ?? '');
  const [gymLocation, setGymLocation] = useState(profile?.gym_location ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFitnessGoal(profile.fitness_goal ?? '');
      setSportType(profile.sport_type ?? '');
      setEquipment(profile.equipment ?? []);
      setSchedule(profile.weekly_schedule ?? defaultWeeklySchedule());
      setGymName(profile.gym_name ?? '');
      setGymLocation(profile.gym_location ?? '');
    }
  }, [profile]);

  const toggleEquipment = (item: string) => {
    setEquipment((prev) =>
      prev.includes(item) ? prev.filter((e) => e !== item) : [...prev, item]
    );
  };

  const toggleDay = (key: keyof WeeklySchedule) => {
    setSchedule((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleNext = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const fieldsByStep: Record<number, Record<string, unknown>> = {
        1: { fitness_goal: fitnessGoal },
        2: { sport_type: sportType },
        3: { equipment },
        4: { weekly_schedule: schedule },
        5: { gym_name: gymName, gym_location: gymLocation },
      };

      const updated = await updateOnboardingStep(user.id, step, fieldsByStep[step]);
      setProfile(updated);

      if (step >= ONBOARDING_STEPS) {
        router.replace('/(app)');
      } else {
        router.push(`/(onboarding)/${step + 1}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save');
    } finally {
      setLoading(false);
    }
  };

  const canContinue = () => {
    switch (step) {
      case 1:
        return !!fitnessGoal;
      case 2:
        return !!sportType;
      case 3:
        return equipment.length > 0;
      case 4:
        return Object.values(schedule).some(Boolean);
      case 5:
        return !!gymName.trim();
      default:
        return false;
    }
  };

  return (
    <Screen scroll>
      <ProgressBar progress={step / ONBOARDING_STEPS} style={styles.progress} />
      <Text variant="labelLarge" style={styles.stepLabel}>
        Step {step} of {ONBOARDING_STEPS}
      </Text>

      {step === 1 && (
        <>
          <Text variant="headlineMedium" style={styles.title}>
            What's your fitness goal?
          </Text>
          <View style={styles.chips}>
            {FITNESS_GOALS.map((goal) => (
              <Chip
                key={goal}
                selected={fitnessGoal === goal}
                onPress={() => setFitnessGoal(goal)}
                style={styles.chip}
              >
                {goal}
              </Chip>
            ))}
          </View>
        </>
      )}

      {step === 2 && (
        <>
          <Text variant="headlineMedium" style={styles.title}>
            What sport do you train?
          </Text>
          <View style={styles.chips}>
            {SPORT_TYPES.map((sport) => (
              <Chip
                key={sport}
                selected={sportType === sport}
                onPress={() => setSportType(sport)}
                style={styles.chip}
              >
                {sport}
              </Chip>
            ))}
          </View>
        </>
      )}

      {step === 3 && (
        <>
          <Text variant="headlineMedium" style={styles.title}>
            What equipment do you have?
          </Text>
          <View style={styles.chips}>
            {EQUIPMENT_OPTIONS.map((item) => (
              <Chip
                key={item}
                selected={equipment.includes(item)}
                onPress={() => toggleEquipment(item)}
                style={styles.chip}
              >
                {item}
              </Chip>
            ))}
          </View>
        </>
      )}

      {step === 4 && (
        <>
          <Text variant="headlineMedium" style={styles.title}>
            When do you usually train?
          </Text>
          <View style={styles.chips}>
            {WEEKDAYS.map((day) => (
              <Chip
                key={day.key}
                selected={schedule[day.key]}
                onPress={() => toggleDay(day.key)}
                style={styles.chip}
              >
                {day.label}
              </Chip>
            ))}
          </View>
        </>
      )}

      {step === 5 && (
        <>
          <Text variant="headlineMedium" style={styles.title}>
            Where do you train?
          </Text>
          <TextInput
            label="Gym name"
            value={gymName}
            onChangeText={setGymName}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Location (city or area)"
            value={gymLocation}
            onChangeText={setGymLocation}
            mode="outlined"
            style={styles.input}
          />
        </>
      )}

      <Button
        mode="contained"
        onPress={handleNext}
        loading={loading}
        disabled={!canContinue()}
        style={styles.nextBtn}
      >
        {step === ONBOARDING_STEPS ? 'Finish' : 'Continue'}
      </Button>

      {step > 1 && (
        <Button mode="text" onPress={() => router.back()} disabled={loading}>
          Back
        </Button>
      )}

      <Snackbar visible={!!error} onDismiss={() => setError(null)}>
        {error}
      </Snackbar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  progress: { marginBottom: 16, borderRadius: 4 },
  stepLabel: { opacity: 0.6, marginBottom: 8 },
  title: { fontWeight: '700', marginBottom: 24 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { marginBottom: 4 },
  input: { marginBottom: 12 },
  nextBtn: { marginTop: 32 },
});
