export const FOLLOWUP_STATUSES = [
  "ACTIVE",
  "COMPLETED",
  "CANCELLED",
  "STOPPED",
  "UNSUBSCRIBED",
] as const;

export type FollowupStatus = (typeof FOLLOWUP_STATUSES)[number];

export const FOLLOWUP_SUMMARY_KEYS = [
  { key: "active", label: "Active" },
  { key: "paused", label: "Paused" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
  { key: "stopped", label: "Stopped" },
  { key: "unsubscribed", label: "Unsubscribed" },
] as const;

export const FOLLOWUP_STEPS = [
  "DAY_0",
  "DAY_1",
  "DAY_4",
  "DAY_7",
  "DAY_12",
  "DAY_20",
  "DAY_30",
  "DAY_45",
  "DAY_60",
  "MONTH_3",
  "MONTH_4",
  "MONTH_5",
  "MONTH_6",
] as const;

export type FollowupSummaryKey =
  (typeof FOLLOWUP_SUMMARY_KEYS)[number]["key"];

export type FollowupStep = (typeof FOLLOWUP_STEPS)[number];

export type FollowupDashboardStats = {
  active: number;
  paused: number;
  completed: number;
  cancelled: number;
  stopped: number;
  unsubscribed: number;
  byStep: Record<FollowupStep, number>;
};

export type FollowupAnalyticsData = {
  enrollment: {
    totalEnrolled: number;
    activeSequences: number;
    completedSequences: number;
    cancelledSequences: number;
    stoppedSequences: number;
    unsubscribedSequences: number;
  };
  delivery: {
    totalSent: number;
    totalDelivered: number;
    totalRead: number;
    totalFailed: number;
  };
  rates: {
    deliveryRate: number;
    readRate: number;
    failureRate: number;
  };
  journey: {
    completionRate: number;
    unsubscribeRate: number;
    crisisRate: number;
  };
  stepPerformance: Record<FollowupStep, number>;
};

export type FollowupTemplateAnalyticsRow = {
  templateKey: string;
  sent: number;
  delivered: number;
  read: number;
  failed: number;
};

export const formatFollowupStepLabel = (step: FollowupStep): string => {
  if (step.startsWith("MONTH_")) {
    const month = step.replace("MONTH_", "");
    return `Month ${month}`;
  }
  const day = step.replace("DAY_", "");
  return `Day ${day}`;
};

export type FollowupPersonRef = {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
};

export type FollowupSessionRef = {
  _id: string;
  start_time: string;
  internalTherapistRating?: string | null;
};

export type FollowupSequenceRow = {
  _id: string;
  userId: string | FollowupPersonRef;
  therapistId: string | FollowupPersonRef;
  sessionId: string | FollowupSessionRef;
  status: FollowupStatus;
  currentStep: FollowupStep;
  enrolledAt: string;
  completedAt?: string | null;
  exitReason?: string | null;
  lastExecutedStep?: FollowupStep | null;
  lastExecutedAt?: string | null;
  lastMessageStep?: FollowupStep | null;
  lastMessageSentAt?: string | null;
  internalTherapistRating?: string | null;
};

export type FollowupListPagination = {
  totalItems: number;
  currentPage: number;
  itemsPerPage: number;
  totalPages: number;
};

export const FOLLOWUP_DELAY_UNITS = ["minutes", "hours", "days"] as const;

export type FollowupDelayUnit = (typeof FOLLOWUP_DELAY_UNITS)[number];

export const FOLLOWUP_RULE_CHANNELS = ["whatsapp"] as const;

export type FollowupRuleChannel = (typeof FOLLOWUP_RULE_CHANNELS)[number];

export const FOLLOWUP_CONCERN_KEYS = [
  "anxiety",
  "depression",
  "trauma",
  "relationships",
  "burnout",
  "grief",
  "lgbtq",
  "teen",
] as const;

export type FollowupConcernKey = (typeof FOLLOWUP_CONCERN_KEYS)[number];

export type ConcernTemplateOverrides = Partial<
  Record<FollowupConcernKey, string>
>;

export type FollowupRuleRow = {
  _id: string;
  step: FollowupStep;
  channel: FollowupRuleChannel;
  isEnabled: boolean;
  delayValue: number;
  delayUnit: FollowupDelayUnit;
  templateKey: string;
  whatsappTemplateKey?: string;
  concernTemplateOverrides?: ConcernTemplateOverrides | null;
  description?: string;
  updatedAt?: string;
  createdAt?: string;
};

export type FollowupRulesPagination = {
  totalItems: number;
  currentPage: number;
  itemsPerPage: number;
  totalPages: number;
};

export type FollowupManagementConfig = {
  _id: string;
  key: string;
  systemEnabled: boolean;
  isEnabled: boolean;
  stopExistingSequences: boolean;
  defaultChannel: FollowupRuleChannel;
  updatedBy?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type FollowupDeliveryHistoryStatus =
  | "NOT_SCHEDULED"
  | "UPCOMING"
  | "SKIPPED"
  | "PENDING"
  | "SENT"
  | "DELIVERED"
  | "READ"
  | "FAILED";

export type FollowupDeliveryHistoryStep = {
  step: FollowupStep;
  templateKey: string | null;
  status: FollowupDeliveryHistoryStatus;
  statusLabel: string;
  sentAt: string | null;
  watiMessageId: string | null;
  failureReason: string | null;
  failureReasonLabel: string | null;
  notScheduledReason: string | null;
  retryCount: number;
  lastUpdated: string | null;
  followupSequenceLogId: string | null;
};

export type FollowupQueueStatus =
  | "WAITING"
  | "ACTIVE"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED"
  | "UNKNOWN"
  | "NOT_SCHEDULED";

export type FollowupDeliveryHistory = {
  followupSequenceId: string;
  sequenceStatus: FollowupStatus;
  nextStep: FollowupStep | null;
  nextExecutionAt: string | null;
  queueStatus: FollowupQueueStatus;
  steps: FollowupDeliveryHistoryStep[];
};

export const formatFollowupRuleChannelLabel = (): string => "WhatsApp";
