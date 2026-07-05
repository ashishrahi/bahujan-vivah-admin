"use client";

import { useState } from "react";
import { RxCross1 } from "react-icons/rx";
import Drawer from "@/components/common/Drawer";
import { FollowupSequenceRow } from "@/data/followup";
import FollowupCancelModal from "@/components/followup/FollowupCancelModal";
import FollowupDetailRow from "@/components/followup/FollowupDetailRow";
import FollowupDetailSection from "@/components/followup/FollowupDetailSection";
import FollowupJourneyTimeline from "@/components/followup/FollowupJourneyTimeline";
import FollowupDeliveryHistoryPanel from "@/components/followup/FollowupDeliveryHistory";
import FollowupNextExecutionPanel from "@/components/followup/FollowupNextExecutionPanel";
import { useFollowupDeliveryHistory } from "@/components/followup/useFollowupDeliveryHistory";
import {
  followupStatusTone,
  formatFollowupDate,
  formatFollowupPersonEmail,
  formatFollowupPersonName,
  formatFollowupSessionDateTime,
  formatFollowupStep,
} from "@/components/followup/followupDisplay";

type FollowupDetailsDrawerProps = {
  open: boolean;
  sequence: FollowupSequenceRow | null;
  onClose: () => void;
  onCancelled: (updated: FollowupSequenceRow) => Promise<void>;
};

const FollowupDetailsDrawer = ({
  open,
  sequence,
  onClose,
  onCancelled,
}: FollowupDetailsDrawerProps) => {
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const canCancel = sequence?.status === "ACTIVE";
  const { history, loading, error } = useFollowupDeliveryHistory(
    sequence?._id ?? null,
    open
  );

  const userEmail = sequence ? formatFollowupPersonEmail(sequence.userId) : null;
  const therapistEmail = sequence
    ? formatFollowupPersonEmail(sequence.therapistId)
    : null;

  return (
    <>
      <Drawer open={open} onClose={onClose}>
        <div
          role="dialog"
          aria-label="Follow-up sequence details"
          className="flex h-full flex-col bg-white text-black"
        >
          <header className="flex shrink-0 items-center justify-between border-b border-primary/20 px-4 py-3">
            <h2 className="text-xl font-serif font-semibold text-primary">
              Follow-up details
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="cursor-pointer text-primary"
            >
              <RxCross1 size={22} />
            </button>
          </header>

          {!sequence ? (
            <p className="p-4 text-sm text-black/60">No sequence selected.</p>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-8">
                <FollowupDetailSection title="Journey Summary">
                  <FollowupDetailRow
                    label="Status"
                    value={
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${followupStatusTone(sequence.status)}`}
                      >
                        {sequence.status}
                      </span>
                    }
                  />
                  <FollowupDetailRow
                    label="Current Step"
                    value={formatFollowupStep(sequence.currentStep)}
                  />
                  <FollowupDetailRow
                    label="Enrolled At"
                    value={formatFollowupDate(sequence.enrolledAt)}
                  />
                  <FollowupDetailRow
                    label="Completed At"
                    value={formatFollowupDate(sequence.completedAt)}
                  />
                  <FollowupDetailRow
                    label="Exit Reason"
                    value={
                      sequence.exitReason?.trim() ? sequence.exitReason : "-"
                    }
                  />
                </FollowupDetailSection>

                <FollowupDetailSection title="Identifiers">
                  <FollowupDetailRow
                    label="User Name"
                    value={formatFollowupPersonName(sequence.userId)}
                  />
                  {userEmail && (
                    <FollowupDetailRow label="User Email" value={userEmail} />
                  )}
                  <FollowupDetailRow
                    label="Therapist Name"
                    value={formatFollowupPersonName(sequence.therapistId)}
                  />
                  {therapistEmail && (
                    <FollowupDetailRow
                      label="Therapist Email"
                      value={therapistEmail}
                    />
                  )}
                </FollowupDetailSection>

                <FollowupDetailSection title="Session Information">
                  <FollowupDetailRow
                    label="Session Date/Time"
                    value={formatFollowupSessionDateTime(sequence.sessionId)}
                  />
                  <FollowupDetailRow
                    label="Enrolled At"
                    value={formatFollowupDate(sequence.enrolledAt)}
                  />
                  <FollowupDetailRow
                    label="Last Executed At"
                    value={formatFollowupDate(sequence.lastExecutedAt)}
                  />
                  <FollowupDetailRow
                    label="Last Message Sent At"
                    value={formatFollowupDate(sequence.lastMessageSentAt)}
                  />
                </FollowupDetailSection>

                <FollowupDetailSection title="Execution Info">
                  <FollowupDetailRow
                    label="Last Executed Step"
                    value={formatFollowupStep(sequence.lastExecutedStep)}
                  />
                  <FollowupDetailRow
                    label="Last Executed At"
                    value={formatFollowupDate(sequence.lastExecutedAt)}
                  />
                  <FollowupDetailRow
                    label="Last Message Step"
                    value={formatFollowupStep(sequence.lastMessageStep)}
                  />
                  <FollowupDetailRow
                    label="Last Message Sent At"
                    value={formatFollowupDate(sequence.lastMessageSentAt)}
                  />
                </FollowupDetailSection>

                <FollowupDetailSection title="Next Execution">
                  <FollowupNextExecutionPanel
                    sequence={sequence}
                    history={history}
                    loading={loading}
                    error={error}
                  />
                </FollowupDetailSection>

                <FollowupDetailSection title="Delivery History">
                  <FollowupDeliveryHistoryPanel
                    history={history}
                    loading={loading}
                    error={error}
                  />
                </FollowupDetailSection>

                <FollowupDetailSection title="Journey Timeline">
                  <FollowupJourneyTimeline sequence={sequence} />
                </FollowupDetailSection>
              </div>

              {canCancel && (
                <footer className="shrink-0 border-t border-primary/20 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setCancelModalOpen(true)}
                    className="rounded-md border border-red-600 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                  >
                    Cancel follow-up
                  </button>
                </footer>
              )}
            </>
          )}
        </div>
      </Drawer>

      {sequence && (
        <FollowupCancelModal
          open={cancelModalOpen}
          sequence={sequence}
          onClose={() => setCancelModalOpen(false)}
          onSuccess={onCancelled}
        />
      )}
    </>
  );
};

export default FollowupDetailsDrawer;
