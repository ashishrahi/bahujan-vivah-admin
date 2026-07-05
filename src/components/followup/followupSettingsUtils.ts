export const LATE_SESSION_ACTIONS = {
  SEND_IMMEDIATELY: "send_immediately",
  SEND_NEXT_DAY_AFTER_QUIET_HOURS: "send_next_day_after_quiet_hours",
} as const;

export type FollowupSettingsData = {
  day0DelayValue: number;
  day0DelayUnit: "minutes" | "hours";
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  lateSessionEnabled: boolean;
  lateSessionCutoff: string;
  lateSessionAction: (typeof LATE_SESSION_ACTIONS)[keyof typeof LATE_SESSION_ACTIONS];
  timezone: string;
  updatedAt?: string;
};

export const DEFAULT_FOLLOWUP_SETTINGS: FollowupSettingsData = {
  day0DelayValue: 2,
  day0DelayUnit: "hours",
  quietHoursEnabled: true,
  quietHoursStart: "21:00",
  quietHoursEnd: "09:00",
  lateSessionEnabled: true,
  lateSessionCutoff: "19:00",
  lateSessionAction: LATE_SESSION_ACTIONS.SEND_NEXT_DAY_AFTER_QUIET_HOURS,
  timezone: "Asia/Kolkata",
};

export type FollowupSettingRowId =
  | "day0Delay"
  | "quietHours"
  | "lateSession"
  | "timezone";

export type FollowupSettingRow = {
  id: FollowupSettingRowId;
  setting: string;
  currentValue: string;
  description: string;
  lastUpdated: string;
};

const formatLateSessionAction = (
  action: FollowupSettingsData["lateSessionAction"]
) => {
  if (action === LATE_SESSION_ACTIONS.SEND_IMMEDIATELY) {
    return "Send immediately";
  }
  return "Send next day after quiet hours";
};

export const mapSettingsToRows = (
  settings: FollowupSettingsData,
  formatDate: (value: string | null | undefined) => string
): FollowupSettingRow[] => {
  const lastUpdated = formatDate(settings.updatedAt);

  return [
    {
      id: "day0Delay",
      setting: "DAY 0 Delay",
      currentValue: `${settings.day0DelayValue} ${settings.day0DelayUnit}`,
      description:
        "How long after a session ends before the DAY 0 follow-up message is scheduled.",
      lastUpdated,
    },
    {
      id: "quietHours",
      setting: "Quiet Hours",
      currentValue: settings.quietHoursEnabled
        ? `Enabled · ${settings.quietHoursStart} – ${settings.quietHoursEnd}`
        : "Disabled",
      description:
        "Time window when follow-up messages should not be sent to users.",
      lastUpdated,
    },
    {
      id: "lateSession",
      setting: "Late Session",
      currentValue: settings.lateSessionEnabled
        ? `Enabled · Cutoff ${settings.lateSessionCutoff} · ${formatLateSessionAction(settings.lateSessionAction)}`
        : "Disabled",
      description:
        "Rules for sessions that end after the cutoff time, including when to send follow-ups.",
      lastUpdated,
    },
    {
      id: "timezone",
      setting: "Timezone",
      currentValue: settings.timezone,
      description:
        "Timezone used to interpret quiet hours, cutoffs, and scheduling windows.",
      lastUpdated,
    },
  ];
};

export const normalizeFollowupSettings = (
  data: Record<string, unknown> | null | undefined
): FollowupSettingsData => ({
  day0DelayValue:
    (data?.day0DelayValue as number) ?? DEFAULT_FOLLOWUP_SETTINGS.day0DelayValue,
  day0DelayUnit:
    (data?.day0DelayUnit as FollowupSettingsData["day0DelayUnit"]) ??
    DEFAULT_FOLLOWUP_SETTINGS.day0DelayUnit,
  quietHoursEnabled:
    (data?.quietHoursEnabled as boolean) ??
    DEFAULT_FOLLOWUP_SETTINGS.quietHoursEnabled,
  quietHoursStart:
    (data?.quietHoursStart as string) ?? DEFAULT_FOLLOWUP_SETTINGS.quietHoursStart,
  quietHoursEnd:
    (data?.quietHoursEnd as string) ?? DEFAULT_FOLLOWUP_SETTINGS.quietHoursEnd,
  lateSessionEnabled:
    (data?.lateSessionEnabled as boolean) ??
    DEFAULT_FOLLOWUP_SETTINGS.lateSessionEnabled,
  lateSessionCutoff:
    (data?.lateSessionCutoff as string) ?? DEFAULT_FOLLOWUP_SETTINGS.lateSessionCutoff,
  lateSessionAction:
    (data?.lateSessionAction as FollowupSettingsData["lateSessionAction"]) ??
    DEFAULT_FOLLOWUP_SETTINGS.lateSessionAction,
  timezone: (data?.timezone as string) ?? DEFAULT_FOLLOWUP_SETTINGS.timezone,
  updatedAt: data?.updatedAt as string | undefined,
});
