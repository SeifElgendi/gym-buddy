import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Avatar, Button, Card, Text } from 'react-native-paper';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import { Screen } from '@/components/ui/Screen';
import { WEEKDAYS } from '@/lib/constants';

export default function ProfileScreen() {
  const { user, profile, reset } = useAuthStore();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    reset();
    router.replace('/(auth)/login');
  };

  const activeDays = profile?.weekly_schedule
    ? WEEKDAYS.filter((d) => profile.weekly_schedule?.[d.key]).map((d) => d.label)
    : [];

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Avatar.Text
          size={72}
          label={(profile?.display_name ?? user?.email ?? 'U').slice(0, 2).toUpperCase()}
        />
        <Text variant="headlineSmall" style={styles.name}>
          {profile?.display_name ?? 'Gym Buddy'}
        </Text>
        <Text variant="bodyMedium" style={styles.email}>
          {user?.email}
        </Text>
      </View>

      <Card style={styles.card} mode="elevated">
        <Card.Content>
          <Text variant="titleMedium" style={styles.cardTitle}>
            Your profile
          </Text>
          <Text variant="bodyMedium">Goal: {profile?.fitness_goal ?? '—'}</Text>
          <Text variant="bodyMedium">Sport: {profile?.sport_type ?? '—'}</Text>
          <Text variant="bodyMedium">Gym: {profile?.gym_name ?? '—'}</Text>
          <Text variant="bodyMedium">Location: {profile?.gym_location ?? '—'}</Text>
          {activeDays.length > 0 && (
            <Text variant="bodyMedium">Schedule: {activeDays.join(', ')}</Text>
          )}
          {profile?.equipment && profile.equipment.length > 0 && (
            <Text variant="bodyMedium">Equipment: {profile.equipment.join(', ')}</Text>
          )}
        </Card.Content>
      </Card>

      <Button mode="outlined" onPress={handleSignOut} style={styles.signOut}>
        Sign out
      </Button>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginBottom: 24, gap: 8 },
  name: { fontWeight: '700', marginTop: 8 },
  email: { opacity: 0.6 },
  card: { marginBottom: 24 },
  cardTitle: { fontWeight: '600', marginBottom: 12 },
  signOut: { marginTop: 8 },
});
