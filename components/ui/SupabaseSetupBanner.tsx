import { StyleSheet } from 'react-native';
import { Banner, Text } from 'react-native-paper';
import { getSupabaseSetupMessage, isSupabaseConfigured } from '@/lib/config';

export function SupabaseSetupBanner() {
  if (isSupabaseConfigured()) return null;

  return (
    <Banner visible icon="alert-circle" style={styles.banner}>
      <Text variant="bodySmall">{getSupabaseSetupMessage()}</Text>
    </Banner>
  );
}

const styles = StyleSheet.create({
  banner: { marginBottom: 16 },
});
