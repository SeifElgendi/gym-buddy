import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Link, router } from 'expo-router';
import { Button, Text, TextInput, Snackbar } from 'react-native-paper';
import { supabase } from '@/lib/supabase';
import { signInWithGoogle } from '@/lib/auth/oauth';
import { Screen } from '@/components/ui/Screen';
import { SupabaseSetupBanner } from '@/components/ui/SupabaseSetupBanner';
import { isSupabaseConfigured } from '@/lib/config';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!isSupabaseConfigured()) {
      setError('Configure Supabase in .env before signing in.');
      return;
    }
    setLoading(true);
    setError(null);
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    router.replace('/');
  };

  const handleGoogle = async () => {
    if (!isSupabaseConfigured()) {
      setError('Configure Supabase in .env before signing in.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
      router.replace('/');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll>
      <SupabaseSetupBanner />
      <Text variant="displaySmall" style={styles.title}>
        Gym Buddy
      </Text>
      <Text variant="bodyLarge" style={styles.subtitle}>
        Find your training partner
      </Text>

      <TextInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={styles.input}
        mode="outlined"
      />
      <TextInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
        mode="outlined"
      />

      <Button mode="contained" onPress={handleLogin} loading={loading} style={styles.btn}>
        Sign in
      </Button>
      <Button mode="outlined" onPress={handleGoogle} disabled={loading} style={styles.btn}>
        Continue with Google
      </Button>

      <View style={styles.footer}>
        <Text variant="bodyMedium">No account? </Text>
        <Link href="/(auth)/register">
          <Text variant="bodyMedium" style={styles.link}>
            Sign up
          </Text>
        </Link>
      </View>

      <Snackbar visible={!!error} onDismiss={() => setError(null)} duration={4000}>
        {error}
      </Snackbar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontWeight: '700', marginTop: 40, marginBottom: 8 },
  subtitle: { opacity: 0.7, marginBottom: 32 },
  input: { marginBottom: 12 },
  btn: { marginTop: 8 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  link: { color: '#6C63FF', fontWeight: '600' },
});
