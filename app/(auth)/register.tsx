import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Link, router } from 'expo-router';
import { Button, Text, TextInput, Snackbar } from 'react-native-paper';
import { supabase } from '@/lib/supabase';
import { ensureUserProfile } from '@/hooks/useAuth';
import { Screen } from '@/components/ui/Screen';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    setLoading(true);
    setError(null);
    const { data, error: authError } = await supabase.auth.signUp({ email, password });
    if (authError) {
      setLoading(false);
      setError(authError.message);
      return;
    }
    if (data.user) {
      await ensureUserProfile(data.user.id);
      if (displayName) {
        await supabase
          .from('user_profiles')
          .update({ display_name: displayName })
          .eq('id', data.user.id);
      }
    }
    setLoading(false);
    router.replace('/');
  };

  return (
    <Screen scroll>
      <Text variant="headlineLarge" style={styles.title}>
        Create account
      </Text>

      <TextInput
        label="Display name"
        value={displayName}
        onChangeText={setDisplayName}
        style={styles.input}
        mode="outlined"
      />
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

      <Button mode="contained" onPress={handleRegister} loading={loading} style={styles.btn}>
        Sign up
      </Button>

      <View style={styles.footer}>
        <Text variant="bodyMedium">Have an account? </Text>
        <Link href="/(auth)/login">
          <Text variant="bodyMedium" style={styles.link}>
            Sign in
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
  title: { fontWeight: '700', marginTop: 40, marginBottom: 24 },
  input: { marginBottom: 12 },
  btn: { marginTop: 16 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  link: { color: '#6C63FF', fontWeight: '600' },
});
