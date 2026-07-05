"use client";

import {
  FollowupDeliveryHistory,
  FollowupDeliveryHistoryStep,
  formatFollowupStepLabel,
} from "@/data/followup";
import {
  followupDeliveryHistoryStatusTone,
  formatFollowupDate,
} from "@/components/followup/followupDisplay";

type FollowupDeliveryHistoryPanelProps = {
  history: FollowupDeliveryHistory | null;
  loading: boolean;
  error: string | null;
};

const displayValue = (value: string | null | undefined) =>
  value?.trim() ? value : "-";

const FollowupDeliveryHistoryPanel = ({
  history,
  loading,
  error,
}: FollowupDeliveryHistoryPanelProps) => {
  if (loading && !history) {
    return <p className="text-sm text-black/60">Loading delivery history…</p>;
  }

  if (error) {
    return (
      <p className="text-sm text-red-600" role="alert">
        {error}
      </p>
    );
  }

  if (!history?.steps?.length) {
    return (
      <p className="text-sm text-black/60">No delivery history available.</p>
    );
  }

  return (
    <div className="space-y-3">
      {loading && (
        <p className="text-xs text-black/50">Refreshing delivery history…</p>
      )}

      <div className="overflow-x-auto rounded-md border border-black/10">
        <table className="min-w-full bg-white text-xs">
          <thead>
            <tr className="bg-primary/5">
              {[
                "Step",
                "Template Key",
                "Status",
                "Sent At",
                "WATI Message ID",
                "Failure Reason",
                "Retry Count",
                "Last Updated",
              ].map((label) => (
                <th
                  key={label}
                  className="px-3 py-2 text-left font-semibold text-primary whitespace-nowrap border-b border-black/10"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {history.steps.map((row: FollowupDeliveryHistoryStep) => (
              <tr key={row.step} className="border-b border-black/5 align-top">
                <td className="px-3 py-2 whitespace-nowrap">
                  <div className="font-medium text-black">
                    {formatFollowupStepLabel(row.step)}
                  </div>
                  <div className="font-mono text-[10px] text-black/45">
                    {row.step}
                  </div>
                </td>
                <td className="px-3 py-2 font-mono break-all">
                  {displayValue(row.templateKey)}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <span
                    className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${followupDeliveryHistoryStatusTone(row.status)}`}
                  >
                    {row.statusLabel}
                  </span>
                  {row.notScheduledReason && (
                    <p className="mt-1 max-w-[12rem] text-[11px] text-black/55">
                      {row.notScheduledReason}
                    </p>
                  )}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {formatFollowupDate(row.sentAt)}
                </td>
                <td className="px-3 py-2 font-mono break-all">
                  {displayValue(row.watiMessageId)}
                </td>
                <td className="px-3 py-2">
                  {row.failureReasonLabel ? (
                    <div>
                      <p className="text-black">{row.failureReasonLabel}</p>
                      {row.failureReason &&
                        row.failureReason !== row.failureReasonLabel && (
                          <p className="mt-0.5 font-mono text-[10px] text-black/45">
                            {row.failureReason}
                          </p>
                        )}
                    </div>
                  ) : (
                    "-"
                  )}
                </td>
                <td className="px-3 py-2 text-center">{row.retryCount}</td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {formatFollowupDate(row.lastUpdated)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FollowupDeliveryHistoryPanel;
