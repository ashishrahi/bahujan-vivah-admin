import { useCallback, useEffect, useState } from "react";
import { FollowupDeliveryHistory } from "@/data/followup";
import { endpoints } from "@/data/endpoints";
import { Fetch } from "@/hooks/apiUtils";

export const useFollowupDeliveryHistory = (
  sequenceId: string | null,
  open: boolean
) => {
  const [history, setHistory] = useState<FollowupDeliveryHistory | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const response: any = await Fetch(
        `${endpoints.Followup.deliveryHistory}/${id}/delivery-history`
      );
      setHistory((response?.data ?? null) as FollowupDeliveryHistory | null);
    } catch (err: any) {
      setHistory(null);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load follow-up details"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open || !sequenceId) {
      return;
    }

    void loadHistory(sequenceId);
  }, [open, sequenceId, loadHistory]);

  return { history, loading, error };
};
