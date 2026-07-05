"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import Modal from "@/components/common/Modal";
import { endpoints } from "@/data/endpoints";
import { FollowupSequenceRow } from "@/data/followup";
import {
  formatFollowupId,
  formatFollowupPersonName,
} from "@/components/followup/followupDisplay";
import { Post } from "@/hooks/apiUtils";

type FollowupCancelModalProps = {
  open: boolean;
  sequence: FollowupSequenceRow;
  onClose: () => void;
  onSuccess: (updated: FollowupSequenceRow) => Promise<void>;
};

const FollowupCancelModal = ({
  open,
  sequence,
  onClose,
  onSuccess,
}: FollowupCancelModalProps) => {
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleClose = () => {
    if (submitting) return;
    setReason("");
    onClose();
  };

  const handleConfirm = async () => {
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      toast.error("Reason is required");
      return;
    }

    setSubmitting(true);
    try {
      const response: any = await Post(endpoints.Followup.cancel, {
        sequenceId: sequence._id,
        reason: trimmedReason,
      });

      if (!response?.success) {
        toast.error(response?.message || "Failed to cancel follow-up sequence");
        return;
      }

      const updated = (response?.data ?? sequence) as FollowupSequenceRow;
      await onSuccess(updated);
      setReason("");
      onClose();
      toast.success("Follow-up sequence cancelled");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to cancel follow-up sequence"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal formtype="Cancel follow-up" isVisible={open} onClose={handleClose}>
      <div className="flex flex-col gap-5 py-4">
        <p className="text-sm text-black/80">
          Cancel this active follow-up sequence for user{" "}
          <span className="font-mono text-xs">
            {(() => {
              const name = formatFollowupPersonName(sequence.userId);
              return name !== "-" ? name : formatFollowupId(sequence.userId);
            })()}
          </span>
          ? This
          action cannot be undone.
        </p>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="followup-cancel-reason"
            className="text-sm font-medium font-serif text-black"
          >
            Reason <span className="text-red-600">*</span>
          </label>
          <textarea
            id="followup-cancel-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={submitting}
            rows={4}
            placeholder="Enter cancellation reason"
            className="border border-black rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-60 resize-y min-h-[6rem]"
          />
        </div>

        <div className="flex flex-wrap justify-end items-center gap-3">
          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="px-6 py-2 text-white text-lg rounded-xl bg-gray-800 hover:bg-gray-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting || !reason.trim()}
            className="px-6 py-2 text-white text-lg rounded-xl bg-primary hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Cancelling…" : "Confirm Cancel"}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default FollowupCancelModal;
