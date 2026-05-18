import { View, StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { ChatMessage, WorkoutPlanData } from '@/lib/types/database';
import { WorkoutPlanPreview } from './WorkoutPlanPreview';

interface MessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const theme = useTheme();

  if (message.message_type === 'workout_plan' && message.payload) {
    const payload = message.payload as { plan?: WorkoutPlanData; preview?: string };
    return (
      <View style={[styles.row, isOwn && styles.rowOwn]}>
        <WorkoutPlanPreview payload={payload} isOwn={isOwn} />
      </View>
    );
  }

  return (
    <View style={[styles.row, isOwn && styles.rowOwn]}>
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: isOwn ? theme.colors.primary : theme.colors.surfaceVariant,
          },
        ]}
      >
        <Text style={{ color: isOwn ? '#fff' : theme.colors.onSurface }}>
          {message.content}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginVertical: 4 },
  rowOwn: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
  },
});
