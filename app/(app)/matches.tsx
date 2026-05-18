import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Avatar, List, Text } from 'react-native-paper';
import { router, useFocusEffect } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { getMatches, getMatchPartnerProfile } from '@/lib/api/matches';
import { Match } from '@/lib/types/database';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { ErrorView } from '@/components/ui/ErrorView';

interface MatchWithPartner extends Match {
  partnerName: string;
  partnerSport: string | null;
}

export default function MatchesScreen() {
  const { user } = useAuthStore();
  const [matches, setMatches] = useState<MatchWithPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMatches = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const raw = await getMatches(user.id);
      const enriched = await Promise.all(
        raw.map(async (match) => {
          const partner = await getMatchPartnerProfile(match, user.id);
          return {
            ...match,
            partnerName: partner.display_name ?? 'Gym Buddy',
            partnerSport: partner.sport_type,
          };
        })
      );
      setMatches(enriched);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load matches');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadMatches();
    }, [loadMatches])
  );

  if (loading) return <LoadingScreen message="Loading matches..." />;
  if (error) return <ErrorView message={error} onRetry={loadMatches} />;

  if (matches.length === 0) {
    return (
      <View style={styles.empty}>
        <Text variant="headlineSmall">No matches yet</Text>
        <Text variant="bodyMedium" style={styles.emptySub}>
          Swipe right on profiles in Discover to find a training partner.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={matches}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <Pressable onPress={() => router.push(`/(app)/chat/${item.id}`)}>
          <List.Item
            title={item.partnerName}
            description={item.partnerSport ?? 'Training partner'}
            left={() => (
              <Avatar.Text
                size={48}
                label={item.partnerName.slice(0, 2).toUpperCase()}
                style={styles.avatar}
              />
            )}
            right={() => <List.Icon icon="chevron-right" />}
          />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: 8 },
  avatar: { marginLeft: 8 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 8 },
  emptySub: { opacity: 0.7, textAlign: 'center' },
});
