export const ONBOARDING_STEPS = 5;

export const FITNESS_GOALS = [
  'Build muscle',
  'Lose weight',
  'Improve endurance',
  'Stay active',
  'Train for sport',
] as const;

export const SPORT_TYPES = [
  'Weightlifting',
  'CrossFit',
  'Running',
  'Cycling',
  'Swimming',
  'Martial arts',
  'Team sports',
  'Other',
] as const;

export const EQUIPMENT_OPTIONS = [
  'Dumbbells',
  'Barbell',
  'Kettlebells',
  'Resistance bands',
  'Pull-up bar',
  'Bench',
  'Cable machine',
  'Bodyweight only',
] as const;

export const WEEKDAYS = [
  { key: 'mon' as const, label: 'Mon' },
  { key: 'tue' as const, label: 'Tue' },
  { key: 'wed' as const, label: 'Wed' },
  { key: 'thu' as const, label: 'Thu' },
  { key: 'fri' as const, label: 'Fri' },
  { key: 'sat' as const, label: 'Sat' },
  { key: 'sun' as const, label: 'Sun' },
];

export const DAY_LABELS: Record<string, string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
};
