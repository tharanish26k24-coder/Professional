import AsyncStorage from '@react-native-async-storage/async-storage';

const REMINDER_PREFS_KEY = '@professionalmate_reminder_prefs';

export const REMINDER_DAY_OPTIONS = [90, 60, 30, 15, 7] as const;
export type ReminderDayOption = (typeof REMINDER_DAY_OPTIONS)[number];

export interface ReminderPreferences {
  enabled: boolean;
  leadDays: ReminderDayOption[];
}

export const DEFAULT_REMINDER_PREFS: ReminderPreferences = {
  enabled: true,
  leadDays: [90, 60, 30, 15, 7],
};

export async function loadReminderPrefs(): Promise<ReminderPreferences> {
  try {
    const raw = await AsyncStorage.getItem(REMINDER_PREFS_KEY);
    if (!raw) return DEFAULT_REMINDER_PREFS;
    const parsed = JSON.parse(raw) as Partial<ReminderPreferences>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      leadDays: Array.isArray(parsed.leadDays)
        ? parsed.leadDays.filter((d): d is ReminderDayOption =>
            REMINDER_DAY_OPTIONS.includes(d as ReminderDayOption),
          )
        : [...DEFAULT_REMINDER_PREFS.leadDays],
    };
  } catch {
    return DEFAULT_REMINDER_PREFS;
  }
}

export async function saveReminderPrefs(prefs: ReminderPreferences): Promise<void> {
  await AsyncStorage.setItem(REMINDER_PREFS_KEY, JSON.stringify(prefs));
}

export function getNextReminderWindow(
  daysRemaining: number,
  enabledLeadDays: ReminderDayOption[],
): ReminderDayOption | null {
  if (daysRemaining < 0 || enabledLeadDays.length === 0) return null;
  const sortedAsc = [...enabledLeadDays].sort((a, b) => a - b);
  return sortedAsc.find((threshold) => daysRemaining <= threshold) ?? null;
}
