import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { getOnboardingHref } from '@/lib/routing';

export default function AuthLayout() {
  const { session, profile, isLoading } = useAuthStore();

  if (isLoading) return <LoadingScreen message="Loading..." />;

  if (session && profile?.onboarding_completed) {
    return <Redirect href="/(app)" />;
  }

  if (session && profile && !profile.onboarding_completed) {
    return <Redirect href={getOnboardingHref(profile)} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
