"use client";

import { useCallback, useEffect, useState } from "react";
import Loader from "@/components/common/Loader";
import { endpoints } from "@/data/endpoints";
import {
  FOLLOWUP_STEPS,
  FollowupAnalyticsData,
  FollowupTemplateAnalyticsRow,
  formatFollowupStepLabel,
} from "@/data/followup";
import { Fetch } from "@/hooks/apiUtils";
import FollowupStatCard from "./FollowupStatCard";

const formatRate = (rate: number) =>
  `${(rate * 100).toFixed(1)}%`;

const emptyAnalytics = (): FollowupAnalyticsData => ({
  enrollment: {
    totalEnrolled: 0,
    activeSequences: 0,
    completedSequences: 0,
    cancelledSequences: 0,
    stoppedSequences: 0,
    unsubscribedSequences: 0,
  },
  delivery: {
    totalSent: 0,
    totalDelivered: 0,
    totalRead: 0,
    totalFailed: 0,
  },
  rates: {
    deliveryRate: 0,
    readRate: 0,
    failureRate: 0,
  },
  journey: {
    completionRate: 0,
    unsubscribeRate: 0,
    crisisRate: 0,
  },
  stepPerformance: Object.fromEntries(
    FOLLOWUP_STEPS.map((step) => [step, 0])
  ) as FollowupAnalyticsData["stepPerformance"],
});

const FollowupAnalytics = () => {
  const [analytics, setAnalytics] = useState<FollowupAnalyticsData | null>(
    null
  );
  const [templates, setTemplates] = useState<FollowupTemplateAnalyticsRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [analyticsResponse, templatesResponse]: any[] = await Promise.all([
        Fetch(endpoints.Followup.analytics),
        Fetch(endpoints.Followup.analyticsTemplates),
      ]);

      if (!analyticsResponse?.success) {
        setError(
          analyticsResponse?.message || "Failed to load follow-up analytics"
        );
        setAnalytics(null);
        setTemplates([]);
        return;
      }

      if (!templatesResponse?.success) {
        setError(
          templatesResponse?.message ||
            "Failed to load follow-up template analytics"
        );
        setAnalytics(null);
        setTemplates([]);
        return;
      }

      setAnalytics(analyticsResponse.data ?? emptyAnalytics());
      setTemplates(templatesResponse.data ?? []);
    } catch (err: any) {
      setAnalytics(null);
      setTemplates([]);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load follow-up analytics"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  if (loading && !analytics && !error) return <Loader />;

  if (error) {
    return (
      <p className="text-sm text-red-600" role="alert">
        {error}
      </p>
    );
  }

  const data = analytics ?? emptyAnalytics();

  const summaryCards = [
    { label: "Total Enrolled", value: data.enrollment.totalEnrolled },
    { label: "Active", value: data.enrollment.activeSequences },
    { label: "Completed", value: data.enrollment.completedSequences },
    { label: "Delivery Rate", value: formatRate(data.rates.deliveryRate) },
    { label: "Read Rate", value: formatRate(data.rates.readRate) },
    { label: "Failure Rate", value: formatRate(data.rates.failureRate) },
    { label: "Crisis Rate", value: formatRate(data.journey.crisisRate) },
    {
      label: "Unsubscribe Rate",
      value: formatRate(data.journey.unsubscribeRate),
    },
  ];

  return (
    <>
      <div>
        <h4 className="text-2xl font-bold pb-5">Follow-up analytics</h4>
        <div className="grid grid-cols-2 gap-4 rounded-lg md:grid-cols-4">
          {summaryCards.map(({ label, value }) => (
            <FollowupStatCard
              key={label}
              label={label}
              value={typeof value === "number" ? value : undefined}
              displayValue={
                typeof value === "string" ? value : value.toLocaleString("en-IN")
              }
            />
          ))}
        </div>
      </div>

      <div className="pt-8">
        <div className="bg-primary/20 shadow rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Step performance</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-primary/20 text-left">
                  <th className="py-2 pr-4 font-semibold">Step</th>
                  <th className="py-2 font-semibold">Messages logged</th>
                </tr>
              </thead>
              <tbody>
                {FOLLOWUP_STEPS.map((step) => (
                  <tr key={step} className="border-b border-primary/10">
                    <td className="py-2 pr-4">
                      {formatFollowupStepLabel(step)}
                    </td>
                    <td className="py-2">
                      {(data.stepPerformance?.[step] ?? 0).toLocaleString(
                        "en-IN"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="pt-6">
        <div className="bg-primary/20 shadow rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Template performance</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-primary/20 text-left">
                  <th className="py-2 pr-4 font-semibold">Template</th>
                  <th className="py-2 pr-4 font-semibold">Sent</th>
                  <th className="py-2 pr-4 font-semibold">Delivered</th>
                  <th className="py-2 pr-4 font-semibold">Read</th>
                  <th className="py-2 font-semibold">Failed</th>
                </tr>
              </thead>
              <tbody>
                {templates.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-4 text-black/60">
                      No template delivery data yet.
                    </td>
                  </tr>
                ) : (
                  templates.map((row) => (
                    <tr
                      key={row.templateKey}
                      className="border-b border-primary/10"
                    >
                      <td className="py-2 pr-4 font-mono text-xs">
                        {row.templateKey}
                      </td>
                      <td className="py-2 pr-4">
                        {row.sent.toLocaleString("en-IN")}
                      </td>
                      <td className="py-2 pr-4">
                        {row.delivered.toLocaleString("en-IN")}
                      </td>
                      <td className="py-2 pr-4">
                        {row.read.toLocaleString("en-IN")}
                      </td>
                      <td className="py-2">
                        {row.failed.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default FollowupAnalytics;
