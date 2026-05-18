import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { LoadingScreen } from '@/components/ui/LoadingScreen';
import { getOnboardingHref } from '@/lib/routing';

export default function Index() {
  const { session, profile, isLoading } = useAuthStore();

  if (isLoading) return <LoadingScreen message="Starting Gym Buddy..." />;

  if (!session) return <Redirect href="/(auth)/login" />;

  if (profile && !profile.onboarding_completed) {
    return <Redirect href={getOnboardingHref(profile)} />;
  }

  return <Redirect href="/(app)" />;
}
