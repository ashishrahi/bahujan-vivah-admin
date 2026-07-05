"use client";

import {
  useState,
  useEffect,
  FormEvent
} from "react";
import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import { Fetch, Put } from "@/hooks/apiUtils";
import ToggleButton from "../common/ToggleButton";
import { handleApiError } from "@/utilities/errorHandler";

interface Props {
  data?: any;
  setFilteredData: (data: any) => void;
  onClose: () => void;
}

const CronForm: React.FC<Props> = ({
  data,
  setFilteredData,
  onClose,
}) => {

  const [form, setForm] = useState({
    _id: "",
    name: "",
    isActive: true,
  });

  const [frequency, setFrequency] = useState("EVERY_MINUTE");
  const [dailyTime, setDailyTime] = useState("02:00");
  const [loading, setLoading] = useState(false);

  // ✅ ADDED STATES
  const [customCron, setCustomCron] = useState("");
  const [customDateTime, setCustomDateTime] = useState("");

  /* Sync from backend enriched response */
  useEffect(() => {
    if (data) {

      setForm({
        _id: data._id,
        name: data.name,
        isActive: data.isActive,
      });

      setFrequency(data.frequencyType || "EVERY_MINUTE");
      setDailyTime(data.dailyTime || "02:00");

      // Restore one-time run from API
      if (data.isOneTime && data.runAt) {
        setFrequency("CUSTOM");
        setCustomCron("");
        const d = new Date(data.runAt);
        const pad = (n: number) => String(n).padStart(2, "0");
        setCustomDateTime(
          `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
        );
      } else if (data.frequencyType === "CUSTOM" && data.schedule) {
        setCustomCron(data.schedule);
        setCustomDateTime("");
      }
    }
  }, [data]);

  /* Generate cron expression */
  const generateCronExpression = () => {
    switch (frequency) {
      case "EVERY_5_MIN":
        return "*/5 * * * *";

      case "EVERY_15_MIN":
        return "*/15 * * * *";

      case "EVERY_HOUR":
        return "0 * * * *";

      case "DAILY":
        const [hour, minute] = dailyTime.split(":");
        return `${minute} ${hour} * * *`;

      // CUSTOM: cron expression only (one-time uses runAt in submit, not this)
      // case "CUSTOM":
      //   if (customCron.trim()) return customCron.trim();
      //   return "* * * * *";

      default:
        return "* * * * *";
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {

      // Custom datetime → one-time (ISO runAt); custom cron text → recurring
      const useOneTimeAt =
        frequency === "CUSTOM" &&
        Boolean(customDateTime.trim()) &&
        !customCron.trim();

      const payload: Record<string, unknown> = {
        isActive: form.isActive,
        ...(useOneTimeAt
          ? {
              isOneTime: true,
              // sending UTC time (toISOString)
              runAt: new Date(customDateTime).toISOString(),
            }
          : {
              isOneTime: false,
              schedule: generateCronExpression(),
            }),
      };
      // Never send schedule + one-time runAt together: branches above are mutually exclusive

      const resp: any = await Put(
        endpoints.Cron.update,
        payload
      );

      if (resp?.success) {

        const refreshed: any = await Fetch(
          endpoints.Cron.fetchAll
        );

        setFilteredData(
          refreshed?.data?.result || []
        );

        toast.success("Cron updated successfully");
        onClose();

      } else {
        toast.error("Failed to update cron");
      }

    } catch(error:any) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>

      <div className="grid grid-cols-1 gap-5">

        <div>
          <label className="font-medium">Cron Name</label>
          <input
            value={form.name}
            disabled
            className="p-2 border rounded-lg w-full bg-gray-100"
          />
        </div>

        <div>
          <label className="font-medium">
            How often should this run?
          </label>

          <select
            value={frequency}
            onChange={(e) =>
              setFrequency(e.target.value)
            }
            className="p-2 border rounded-lg w-full mt-2"
          >
            <option value="EVERY_MINUTE">Every Minute</option>
            <option value="EVERY_5_MIN">Every 5 Minutes</option>
            <option value="EVERY_15_MIN">Every 15 Minutes</option>
            <option value="EVERY_HOUR">Every Hour</option>
            <option value="DAILY">Once Daily</option>

            {/* ADDED */}
            {/* <option value="CUSTOM">Custom (Exact Time)</option> */}
          </select>
        </div>

        {frequency === "DAILY" && (
          <div>
            <label className="font-medium">
              Run at (24h format)
            </label>
            <input
              type="time"
              value={dailyTime}
              onChange={(e) =>
                setDailyTime(e.target.value)
              }
              className="p-2 border rounded-lg w-full"
            />
          </div>
        )}

        {/* ✅ ADDED CUSTOM UI */}
        {frequency === "CUSTOM" && (
          <div className="space-y-3">

            <div>
              <label className="font-medium">
                Select Exact Date & Time
              </label>
              <input
                type="datetime-local"
                value={customDateTime}
                disabled={Boolean(customCron.trim())}
                onChange={(e) => {
                  const v = e.target.value;
                  setCustomDateTime(v);
                  if (v) setCustomCron("");
                }}
                className="p-2 border rounded-lg w-full mt-1 disabled:opacity-60"
              />
            </div>

            <div>
              <label className="font-medium">
                Or Enter Cron Expression
              </label>
              <input
                type="text"
                placeholder="e.g. 30 14 * * *"
                value={customCron}
                disabled={Boolean(customDateTime.trim())}
                onChange={(e) => {
                  const v = e.target.value;
                  setCustomCron(v);
                  if (v.trim()) setCustomDateTime("");
                }}
                className="p-2 border rounded-lg w-full mt-1 disabled:opacity-60"
              />
            </div>

          </div>
        )}

        <div className="flex items-center justify-between">
          <label className="font-medium">
            Enable Cron
          </label>

          <ToggleButton
            data={form.isActive}
            setState={() =>
              setForm((prev) => ({
                ...prev,
                isActive: !prev.isActive,
              }))
            }
          />
        </div>

      </div>

      <div className="flex gap-3 mt-6">
        <button
          type="submit"
          disabled={loading}
          className="bg-primary text-white px-4 py-2 rounded disabled:opacity-60"
        >
          {loading ? "Saving..." : "Update"}
        </button>

        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          Cancel
        </button>
      </div>

    </form>
  );
};

export default CronForm;