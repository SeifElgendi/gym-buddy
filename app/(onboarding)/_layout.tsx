import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { LoadingScreen } from '@/components/ui/LoadingScreen';

export default function OnboardingLayout() {
  const { session, profile, isLoading } = useAuthStore();

  if (isLoading) return <LoadingScreen message="Loading..." />;

  if (!session) return <Redirect href="/(auth)/login" />;

  if (profile?.onboarding_completed) return <Redirect href="/(app)" />;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="[step]" />
    </Stack>
  );
}
