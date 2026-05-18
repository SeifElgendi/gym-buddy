import { View, StyleSheet } from 'react-native';
import { Card, Checkbox, Text } from 'react-native-paper';
import { WorkoutExercise } from '@/lib/types/database';

interface ExerciseCardProps {
  exercise: WorkoutExercise;
  dayKey: string;
  completedSets: Set<number>;
  onToggleSet: (setIndex: number, completed: boolean) => void;
}

export function ExerciseCard({
  exercise,
  completedSets,
  onToggleSet,
}: ExerciseCardProps) {
  return (
    <Card style={styles.card} mode="elevated">
      <Card.Content>
        <Text variant="titleMedium" style={styles.name}>
          {exercise.name}
        </Text>
        {exercise.sets.map((set, index) => {
          const done = completedSets.has(index);
          return (
            <View key={index} style={styles.setRow}>
              <Checkbox
                status={done ? 'checked' : 'unchecked'}
                onPress={() => onToggleSet(index, !done)}
              />
              <Text variant="bodyMedium">
                Set {index + 1}: {set.reps} reps · Rest {set.restSeconds}s
              </Text>
            </View>
          );
        })}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  name: { marginBottom: 8, fontWeight: '600' },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
