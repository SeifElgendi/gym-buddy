import { View, StyleSheet } from 'react-native';
import { Avatar, Card, Chip, Text } from 'react-native-paper';
import { DiscoverProfile } from '@/lib/types/database';
import { WEEKDAYS } from '@/lib/constants';

interface SwipeCardProps {
  profile: DiscoverProfile;
}

export function SwipeCard({ profile }: SwipeCardProps) {
  const activeDays = profile.weekly_schedule
    ? WEEKDAYS.filter((d) => profile.weekly_schedule?.[d.key]).map((d) => d.label)
    : [];

  return (
    <Card style={styles.card} mode="elevated">
      <Card.Content style={styles.content}>
        <Avatar.Text
          size={80}
          label={(profile.display_name ?? 'U').slice(0, 2).toUpperCase()}
          style={styles.avatar}
        />
        <Text variant="headlineSmall" style={styles.name}>
          {profile.display_name ?? 'Gym Buddy'}
        </Text>
        {profile.sport_type && (
          <Chip icon="dumbbell" style={styles.chip}>
            {profile.sport_type}
          </Chip>
        )}
        {profile.fitness_goal && (
          <Text variant="bodyMedium" style={styles.meta}>
            Goal: {profile.fitness_goal}
          </Text>
        )}
        {(profile.gym_name || profile.gym_location) && (
          <Text variant="bodyMedium" style={styles.meta}>
            📍 {profile.gym_name}
            {profile.gym_location ? ` · ${profile.gym_location}` : ''}
          </Text>
        )}
        {activeDays.length > 0 && (
          <View style={styles.schedule}>
            <Text variant="labelLarge">Schedule</Text>
            <Text variant="bodySmall">{activeDays.join(' · ')}</Text>
          </View>
        )}
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    marginHorizontal: 8,
    borderRadius: 20,
  },
  content: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  avatar: { marginBottom: 12 },
  name: { fontWeight: '700' },
  chip: { marginVertical: 4 },
  meta: { opacity: 0.8, textAlign: 'center' },
  schedule: { marginTop: 16, alignItems: 'center' },
});
