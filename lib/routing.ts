import { UserProfile } from '@/lib/types/database';

export function getOnboardingHref(profile: UserProfile | null | undefined): `/(onboarding)/${number}` {
  const step = Math.max(1, Math.min((profile?.onboarding_step ?? 0) + 1, 5));
  return `/(onboarding)/${step}`;
}
