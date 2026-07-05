"use client";

import { useCallback, useEffect, useState } from "react";
import Loader from "@/components/common/Loader";
import { endpoints } from "@/data/endpoints";
import {
  FOLLOWUP_STEPS,
  FOLLOWUP_SUMMARY_KEYS,
  FollowupDashboardStats,
  formatFollowupStepLabel,
} from "@/data/followup";
import { Fetch } from "@/hooks/apiUtils";
import FollowupStatCard from "./FollowupStatCard";

const emptyStats = (): FollowupDashboardStats => ({
  active: 0,
  paused: 0,
  completed: 0,
  cancelled: 0,
  stopped: 0,
  unsubscribed: 0,
  byStep: Object.fromEntries(
    FOLLOWUP_STEPS.map((step) => [step, 0])
  ) as FollowupDashboardStats["byStep"],
});

const FollowupDashboard = () => {
  const [data, setData] = useState<FollowupDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response: any = await Fetch(endpoints.Followup.dashboard);
      if (!response?.success) {
        setError(response?.message || "Failed to load follow-up dashboard");
        setData(null);
        return;
      }
      setData(response.data ?? emptyStats());
    } catch (err: any) {
      setData(null);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load follow-up dashboard"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const stats = data ?? emptyStats();

  if (loading && !data && !error) return <Loader />;

  if (error) {
    return (
      <p className="text-sm text-red-600" role="alert">
        {error}
      </p>
    );
  }

  return (
    <>
      <div>
        <h4 className="text-2xl font-bold pb-5">Sequence status</h4>
        <div className="grid grid-cols-3 gap-4 rounded-lg lg:grid-cols-6">
          {FOLLOWUP_SUMMARY_KEYS.map(({ key, label }) => (
            <FollowupStatCard
              key={key}
              label={label}
              value={stats[key] ?? 0}
            />
          ))}
        </div>
      </div>

      <div className="pt-6">
        <div className="bg-primary/20 shadow rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-4">Current step</h3>
          <div className="grid grid-cols-5 gap-4 rounded-lg">
            {FOLLOWUP_STEPS.map((step) => (
              <FollowupStatCard
                key={step}
                label={formatFollowupStepLabel(step)}
                value={stats.byStep?.[step] ?? 0}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default FollowupDashboard;
