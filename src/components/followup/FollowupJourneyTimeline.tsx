"use client";

import {
  FOLLOWUP_STEPS,
  FollowupSequenceRow,
  formatFollowupStepLabel,
} from "@/data/followup";
import {
  followupTimelineMarker,
  getFollowupTimelineStepState,
} from "@/components/followup/followupDisplay";

type FollowupJourneyTimelineProps = {
  sequence: FollowupSequenceRow;
};

const markerStyles = {
  completed: "text-green-700 bg-green-50 border-green-200",
  current: "text-primary bg-primary/10 border-primary/40",
  future: "text-black/40 bg-gray-50 border-gray-200",
} as const;

const connectorStyles = {
  completed: "bg-green-300",
  current: "bg-primary/40",
  future: "bg-gray-200",
} as const;

const FollowupJourneyTimeline = ({ sequence }: FollowupJourneyTimelineProps) => {
  return (
    <ol className="space-y-0">
      {FOLLOWUP_STEPS.map((step, index) => {
        const state = getFollowupTimelineStepState(
          step,
          sequence.currentStep,
          sequence.status,
          sequence.lastExecutedStep
        );
        const isLast = index === FOLLOWUP_STEPS.length - 1;

        return (
          <li key={step} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${markerStyles[state]}`}
                aria-hidden
              >
                {followupTimelineMarker(state)}
              </span>
              {!isLast && (
                <span
                  className={`my-1 w-0.5 flex-1 min-h-[1.25rem] ${connectorStyles[state]}`}
                  aria-hidden
                />
              )}
            </div>
            <div className={`pb-5 ${isLast ? "pb-0" : ""}`}>
              <p className="text-sm font-medium text-black font-serif">
                {formatFollowupStepLabel(step)}
              </p>
              <p className="text-xs text-black/50 font-mono">{step}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
};

export default FollowupJourneyTimeline;
