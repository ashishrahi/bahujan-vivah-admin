"use client";

import {
  FollowupDeliveryHistory,
  FollowupSequenceRow,
  FollowupStep,
} from "@/data/followup";
import FollowupDetailRow from "@/components/followup/FollowupDetailRow";
import {
  followupQueueStatusTone,
  formatFollowupScheduledFor,
  formatFollowupStep,
  formatFollowupTimeRemaining,
} from "@/components/followup/followupDisplay";

type FollowupNextExecutionPanelProps = {
  sequence: FollowupSequenceRow;
  history: FollowupDeliveryHistory | null;
  loading: boolean;
  error: string | null;
};

const displayStep = (step: FollowupStep | null | undefined) =>
  step ? formatFollowupStep(step) : "—";

const FollowupNextExecutionPanel = ({
  sequence,
  history,
  loading,
  error,
}: FollowupNextExecutionPanelProps) => {
  if (loading && !history) {
    return <p className="text-sm text-black/60">Loading next execution…</p>;
  }

  if (error) {
    return (
      <p className="text-sm text-red-600" role="alert">
        {error}
      </p>
    );
  }

  const queueStatus = history?.queueStatus ?? null;
  const isCompleted = queueStatus === "COMPLETED";
  const isCancelled = queueStatus === "CANCELLED";

  const showTerminalNextStep = isCompleted || isCancelled;

  return (
    <>
      {loading && (
        <p className="text-xs text-black/50">Refreshing next execution…</p>
      )}

      <FollowupDetailRow
        label="Current Step"
        value={formatFollowupStep(sequence.currentStep)}
      />

      <FollowupDetailRow
        label="Next Step"
        value={
          showTerminalNextStep ? "—" : displayStep(history?.nextStep)
        }
      />

      <FollowupDetailRow
        label="Scheduled For"
        value={
          showTerminalNextStep
            ? "—"
            : formatFollowupScheduledFor(history?.nextExecutionAt)
        }
      />

      {!showTerminalNextStep && (
        <FollowupDetailRow
          label="Time Remaining"
          value={formatFollowupTimeRemaining(history?.nextExecutionAt)}
        />
      )}

      <FollowupDetailRow
        label="Queue Status"
        value={
          queueStatus ? (
            <span
              className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${followupQueueStatusTone(queueStatus)}`}
            >
              {queueStatus}
            </span>
          ) : (
            "—"
          )
        }
      />
    </>
  );
};

export default FollowupNextExecutionPanel;
