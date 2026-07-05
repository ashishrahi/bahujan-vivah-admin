import dayjs from "dayjs";
import {
  FOLLOWUP_STEPS,
  FollowupDeliveryHistoryStatus,
  FollowupPersonRef,
  FollowupQueueStatus,
  FollowupSessionRef,
  FollowupStatus,
  FollowupStep,
  formatFollowupStepLabel,
} from "@/data/followup";

type FollowupRefId =
  | string
  | { _id?: string | { toString(): string }; toString(): string }
  | null
  | undefined;

export const resolveFollowupRefId = (value: FollowupRefId): string | null => {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (typeof value === "object" && value._id != null) {
    return String(value._id);
  }
  return String(value);
};

export const formatFollowupId = (value: FollowupRefId) => {
  return resolveFollowupRefId(value) ?? "-";
};

export const formatFollowupPersonName = (
  person: FollowupPersonRef | string | null | undefined
) => {
  if (!person || typeof person === "string") return "-";
  const name = [person.firstName, person.lastName].filter(Boolean).join(" ");
  return name.trim() || "-";
};

export const formatFollowupPersonEmail = (
  person: FollowupPersonRef | string | null | undefined
) => {
  if (!person || typeof person === "string") return null;
  const email = person.email?.trim();
  return email || null;
};

export const formatFollowupSessionDateTime = (
  session: FollowupSessionRef | string | null | undefined
) => {
  if (!session || typeof session === "string") return "-";
  return formatFollowupDate(session.start_time);
};

export const formatFollowupDate = (value: string | null | undefined) => {
  if (!value) return "-";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("YYYY-MM-DD HH:mm:ss") : "-";
};

export const formatFollowupScheduledFor = (value: string | null | undefined) => {
  if (!value) return "—";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("DD MMM YYYY hh:mm A") : "—";
};

export const formatFollowupTimeRemaining = (
  value: string | null | undefined
) => {
  if (!value) return "—";
  const target = dayjs(value);
  if (!target.isValid()) return "—";

  const diffMs = target.diff(dayjs());
  if (diffMs <= 0) return "Due now";

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }

  return `${minutes}m`;
};

export const formatFollowupStep = (step: FollowupStep | null | undefined) => {
  if (!step) return "-";
  return formatFollowupStepLabel(step);
};

export const followupStatusTone = (status: FollowupStatus) => {
  switch (status) {
    case "ACTIVE":
      return "bg-green-100 text-green-800 border-green-200";
    case "COMPLETED":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "CANCELLED":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "STOPPED":
      return "bg-gray-100 text-gray-800 border-gray-200";
    case "UNSUBSCRIBED":
      return "bg-red-100 text-red-800 border-red-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

export type FollowupTimelineStepState = "completed" | "current" | "future";

const TERMINAL_FOLLOWUP_STATUSES: FollowupStatus[] = [
  "COMPLETED",
  "CANCELLED",
  "STOPPED",
  "UNSUBSCRIBED",
];

export const getFollowupTimelineStepState = (
  step: FollowupStep,
  currentStep: FollowupStep,
  status: FollowupStatus,
  lastExecutedStep: FollowupStep | null | undefined
): FollowupTimelineStepState => {
  const stepIndex = FOLLOWUP_STEPS.indexOf(step);

  if (TERMINAL_FOLLOWUP_STATUSES.includes(status)) {
    const lastExecutedIndex = lastExecutedStep
      ? FOLLOWUP_STEPS.indexOf(lastExecutedStep)
      : -1;
    if (lastExecutedIndex >= 0 && stepIndex <= lastExecutedIndex) {
      return "completed";
    }
    return "future";
  }

  const currentIndex = FOLLOWUP_STEPS.indexOf(currentStep);

  if (stepIndex < currentIndex) return "completed";
  if (stepIndex === currentIndex) return "current";
  return "future";
};

export const formatFollowupRuleChannel = (
  _channel: string | null | undefined
) => "WhatsApp";

export const formatFollowupRuleDelay = (
  delayValue: number,
  delayUnit: string | null | undefined
) => {
  const unit = String(delayUnit ?? "days");
  const label = unit.charAt(0).toUpperCase() + unit.slice(1);
  return `${delayValue} ${label}`;
};

export const formatFollowupRuleDate = (value: string | null | undefined) => {
  if (!value) return "-";
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format("YYYY-MM-DD") : "-";
};

export const formatFollowupConcernLabel = (concernKey: string) => {
  if (concernKey === "lgbtq") return "LGBTQ+";
  return concernKey.charAt(0).toUpperCase() + concernKey.slice(1);
};

export const formatConcernOverrideCount = (
  overrides: Record<string, string> | null | undefined
) => {
  if (!overrides) return "—";
  const count = Object.values(overrides).filter((value) => value?.trim()).length;
  return count > 0 ? String(count) : "—";
};

export const followupRuleStatusTone = (isEnabled: boolean) => {
  return isEnabled
    ? "bg-green-100 text-green-700 border border-green-200"
    : "bg-red-100 text-red-700 border border-red-200";
};

export const followupTimelineMarker = (state: FollowupTimelineStepState) => {
  switch (state) {
    case "completed":
      return "✓";
    case "current":
      return "●";
    case "future":
      return "○";
  }
};

export const followupDeliveryHistoryStatusTone = (
  status: FollowupDeliveryHistoryStatus
) => {
  switch (status) {
    case "SENT":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "DELIVERED":
      return "bg-green-100 text-green-800 border-green-200";
    case "READ":
      return "bg-emerald-100 text-emerald-800 border-emerald-200";
    case "FAILED":
      return "bg-red-100 text-red-800 border-red-200";
    case "PENDING":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "SKIPPED":
      return "bg-gray-100 text-gray-700 border-gray-200";
    case "NOT_SCHEDULED":
      return "bg-slate-100 text-slate-700 border-slate-200";
    case "UPCOMING":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

export const followupQueueStatusTone = (status: FollowupQueueStatus) => {
  switch (status) {
    case "WAITING":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "ACTIVE":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "COMPLETED":
      return "bg-green-100 text-green-800 border-green-200";
    case "FAILED":
      return "bg-red-100 text-red-800 border-red-200";
    case "CANCELLED":
      return "bg-amber-100 text-amber-800 border-amber-200";
    case "NOT_SCHEDULED":
      return "bg-slate-100 text-slate-700 border-slate-200";
    case "UNKNOWN":
      return "bg-slate-100 text-slate-600 border-slate-300";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};
