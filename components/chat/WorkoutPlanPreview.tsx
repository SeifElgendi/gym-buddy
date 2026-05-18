import { StyleSheet } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';
import { WorkoutPlanData } from '@/lib/types/database';

interface WorkoutPlanPreviewProps {
  payload: { plan?: WorkoutPlanData; preview?: string };
  isOwn: boolean;
}

export function WorkoutPlanPreview({ payload, isOwn }: WorkoutPlanPreviewProps) {
  const theme = useTheme();
  const plan = payload.plan;
  const preview = payload.preview ?? 'Workout plan';

  return (
    <Card
      style={[
        styles.card,
        { backgroundColor: isOwn ? theme.colors.primaryContainer : theme.colors.surface },
      ]}
    >
      <Card.Content>
        <Text variant="labelLarge">💪 Workout Plan</Text>
        <Text variant="bodyMedium" style={styles.preview}>
          {preview}
        </Text>
        {plan?.days?.slice(0, 3).map((day) => (
          <Text key={day.key} variant="bodySmall" style={styles.day}>
            {day.name}: {day.exercises.length} exercises
          </Text>
        ))}
        {(plan?.days?.length ?? 0) > 3 && (
          <Text variant="bodySmall" style={styles.more}>
            +{(plan?.days?.length ?? 0) - 3} more days
          </Text>
        )}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { maxWidth: '85%', borderRadius: 16 },
  preview: { marginTop: 4, marginBottom: 8 },
  day: { opacity: 0.8 },
  more: { marginTop: 4, fontStyle: 'italic' },
});
