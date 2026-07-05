export const APPLY_ON_OPTIONS = ["ALL", "SESSION", "COURSE", "PLAN"] as const;

export type ApplyOnValue = (typeof APPLY_ON_OPTIONS)[number];

const APPLY_ON_ALIAS_TO_ENUM: Record<string, ApplyOnValue> = {
  "": "ALL",
  ALL: "ALL",
  ANY: "ALL",
  GLOBAL: "ALL",
  ORDER: "ALL",
  SESSION: "SESSION",
  SESSIONS: "SESSION",
  BOOKING: "SESSION",
  BOOKINGS: "SESSION",
  COURSE: "COURSE",
  COURSES: "COURSE",
  PACKAGE: "COURSE",
  PACKAGES: "COURSE",
  PLAN: "PLAN",
  PLANS: "PLAN",
  SUBSCRIPTION: "PLAN",
  SUBSCRIPTIONS: "PLAN",
  MEMBERSHIP: "PLAN",
  MEMBERSHIPS: "PLAN",
};

export const normalizeApplyOn = (
  value: unknown,
  defaultValue: ApplyOnValue = "ALL"
): ApplyOnValue | null => {
  const normalized = String(value ?? "").trim().toUpperCase();
  if (!normalized) return defaultValue;
  return APPLY_ON_ALIAS_TO_ENUM[normalized] ?? null;
};
