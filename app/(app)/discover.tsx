import { useCallback, useRef, useState } from 'react';
import { Animated, Dimensions, PanResponder, StyleSheet, View } from 'react-native';
import { Button, Text, Snackbar } from 'react-native-paper';
import { useFocusEffect } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { getDiscoverProfiles } from '@/lib/api/profiles';
import { recordSwipe } from '@/lib/api/matches';
import { SwipeCard } from '@/components/discover/SwipeCard';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { ErrorView } from '@/components/ui/ErrorView';
import { DiscoverProfile } from '@/lib/types/database';

const SWIPE_THRESHOLD = 120;
const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function DiscoverScreen() {
  const { user } = useAuthStore();
  const [profiles, setProfiles] = useState<DiscoverProfile[]>([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [matchNotice, setMatchNotice] = useState<string | null>(null);

  const position = useRef(new Animated.ValueXY()).current;

  const loadProfiles = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getDiscoverProfiles(user.id);
      setProfiles((data ?? []) as DiscoverProfile[]);
      setIndex(0);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load profiles');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      loadProfiles();
    }, [loadProfiles])
  );

  const current = profiles[index];

  const resetPosition = () => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      useNativeDriver: true,
    }).start();
  };

  const swipe = async (direction: 'like' | 'pass') => {
    if (!user || !current) return;

    const toX = direction === 'like' ? SCREEN_WIDTH : -SCREEN_WIDTH;
    Animated.timing(position, {
      toValue: { x: toX, y: 0 },
      duration: 250,
      useNativeDriver: true,
    }).start(async () => {
      try {
        await recordSwipe(user.id, current.id, direction);
        if (direction === 'like') {
          setMatchNotice('Liked! You will match if they like you back.');
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Swipe failed');
      }
      position.setValue({ x: 0, y: 0 });
      setIndex((i) => i + 1);
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy * 0.3 });
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) swipe('like');
        else if (gesture.dx < -SWIPE_THRESHOLD) swipe('pass');
        else resetPosition();
      },
    })
  ).current;

  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ['-8deg', '0deg', '8deg'],
    extrapolate: 'clamp',
  });

  if (loading) return <LoadingScreen message="Finding gym buddies..." />;
  if (error && profiles.length === 0) return <ErrorView message={error} onRetry={loadProfiles} />;

  if (!current) {
    return (
      <View style={styles.empty}>
        <Text variant="headlineSmall">No more profiles</Text>
        <Text variant="bodyMedium" style={styles.emptySub}>
          Check back later for new gym buddies near you.
        </Text>
        <Button mode="contained" onPress={loadProfiles}>
          Refresh
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.cardWrapper,
          {
            transform: [
              { translateX: position.x },
              { translateY: position.y },
              { rotate },
            ],
          },
        ]}
        {...panResponder.panHandlers}
      >
        <SwipeCard profile={current} />
      </Animated.View>

      <View style={styles.actions}>
        <Button mode="outlined" onPress={() => swipe('pass')} textColor="#FF6584">
          Pass
        </Button>
        <Button mode="contained" onPress={() => swipe('like')}>
          Like
        </Button>
      </View>

      <Snackbar visible={!!error} onDismiss={() => setError(null)}>
        {error}
      </Snackbar>
      <Snackbar visible={!!matchNotice} onDismiss={() => setMatchNotice(null)} duration={2000}>
        {matchNotice}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center' },
  cardWrapper: { flex: 1, maxHeight: '70%' },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 24,
    gap: 16,
  },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 },
  emptySub: { opacity: 0.7, textAlign: 'center', marginBottom: 16 },
});
