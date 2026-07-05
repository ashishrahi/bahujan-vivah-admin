"use client";

import { FormEvent, useEffect, useState } from "react";
import { toast } from "react-toastify";
import ToggleButton from "@/components/common/ToggleButton";
import { endpoints } from "@/data/endpoints";
import { Patch } from "@/hooks/apiUtils";
import { handleApiError } from "@/utilities/errorHandler";
import {
  FollowupSettingsData,
  LATE_SESSION_ACTIONS,
} from "@/components/followup/followupSettingsUtils";

const inputBaseClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-primary/70 focus:ring-2 focus:ring-primary/15 disabled:bg-gray-100";
const sectionCardClass = "rounded-xl border border-gray-200 bg-gray-50/40 p-4 md:p-5";
const labelClass = "mb-1.5 text-sm font-semibold text-gray-700";
const toggleLabelClass = "text-sm font-semibold text-gray-700";

const TIMEZONE_OPTIONS = ["Asia/Kolkata", "UTC", "Asia/Dubai", "Europe/London"];

type FollowupSettingsFormProps = {
  data: FollowupSettingsData;
  onClose: () => void;
  onSaved: (data: FollowupSettingsData) => void | Promise<void>;
};

const FollowupSettingsForm = ({
  data,
  onClose,
  onSaved,
}: FollowupSettingsFormProps) => {
  const [form, setForm] = useState<FollowupSettingsData>(data);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(data);
  }, [data]);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = event.target;
    const checked =
      type === "checkbox"
        ? (event.target as HTMLInputElement).checked
        : undefined;

    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : name === "day0DelayValue"
            ? Number(value)
            : value,
    }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);

    try {
      const { updatedAt: _updatedAt, ...payload } = form;
      const response: any = await Patch(endpoints.Followup.settings, payload);
      if (response?.success) {
        toast.success("Follow-up settings saved");
        await onSaved(response.data ?? form);
        onClose();
      } else {
        toast.error(response?.message || "Failed to save follow-up settings");
      }
    } catch (err: any) {
      handleApiError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`space-y-5 ${saving ? "pointer-events-none opacity-70" : ""}`}
    >
      <div className={sectionCardClass}>
        <div className="mb-4 border-b border-gray-200 pb-2">
          <h3 className="text-base font-semibold text-gray-800">DAY 0 Scheduling</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
          <div className="flex flex-col">
            <label htmlFor="day0DelayValue" className={labelClass}>
              After Session Delay
            </label>
            <input
              id="day0DelayValue"
              name="day0DelayValue"
              type="number"
              min={1}
              value={form.day0DelayValue}
              onChange={handleChange}
              className={inputBaseClass}
            />
          </div>

          <div className="flex flex-col">
            <label htmlFor="day0DelayUnit" className={labelClass}>
              Delay Unit
            </label>
            <select
              id="day0DelayUnit"
              name="day0DelayUnit"
              value={form.day0DelayUnit}
              onChange={handleChange}
              className={inputBaseClass}
            >
              <option value="hours">Hours</option>
              <option value="minutes">Minutes</option>
            </select>
          </div>
        </div>
      </div>

      <div className={sectionCardClass}>
        <div className="mb-4 border-b border-gray-200 pb-2">
          <h3 className="text-base font-semibold text-gray-800">Quiet Hours</h3>
        </div>
        <div className="space-y-4 md:space-y-5">
          <div className="flex items-center justify-between">
            <label className={toggleLabelClass}>Enable Quiet Hours</label>
            <ToggleButton
              data={form.quietHoursEnabled}
              setState={setForm}
              formkey="quietHoursEnabled"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
            <div className="flex flex-col">
              <label htmlFor="quietHoursStart" className={labelClass}>
                Start Time
              </label>
              <input
                id="quietHoursStart"
                name="quietHoursStart"
                type="time"
                value={form.quietHoursStart}
                onChange={handleChange}
                disabled={!form.quietHoursEnabled}
                className={inputBaseClass}
              />
            </div>

            <div className="flex flex-col">
              <label htmlFor="quietHoursEnd" className={labelClass}>
                End Time
              </label>
              <input
                id="quietHoursEnd"
                name="quietHoursEnd"
                type="time"
                value={form.quietHoursEnd}
                onChange={handleChange}
                disabled={!form.quietHoursEnabled}
                className={inputBaseClass}
              />
            </div>
          </div>
        </div>
      </div>

      <div className={sectionCardClass}>
        <div className="mb-4 border-b border-gray-200 pb-2">
          <h3 className="text-base font-semibold text-gray-800">Late Session</h3>
        </div>
        <div className="space-y-4 md:space-y-5">
          <div className="flex items-center justify-between">
            <label className={toggleLabelClass}>Enable</label>
            <ToggleButton
              data={form.lateSessionEnabled}
              setState={setForm}
              formkey="lateSessionEnabled"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
            <div className="flex flex-col">
              <label htmlFor="lateSessionCutoff" className={labelClass}>
                Cutoff Time
              </label>
              <input
                id="lateSessionCutoff"
                name="lateSessionCutoff"
                type="time"
                value={form.lateSessionCutoff}
                onChange={handleChange}
                disabled={!form.lateSessionEnabled}
                className={inputBaseClass}
              />
            </div>
          </div>

          <div>
            <p className={`${labelClass} mb-2`}>If session ends after cutoff</p>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-gray-800">
                <input
                  type="radio"
                  name="lateSessionAction"
                  value={LATE_SESSION_ACTIONS.SEND_IMMEDIATELY}
                  checked={
                    form.lateSessionAction === LATE_SESSION_ACTIONS.SEND_IMMEDIATELY
                  }
                  onChange={handleChange}
                  disabled={!form.lateSessionEnabled}
                />
                Send immediately
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-800">
                <input
                  type="radio"
                  name="lateSessionAction"
                  value={LATE_SESSION_ACTIONS.SEND_NEXT_DAY_AFTER_QUIET_HOURS}
                  checked={
                    form.lateSessionAction ===
                    LATE_SESSION_ACTIONS.SEND_NEXT_DAY_AFTER_QUIET_HOURS
                  }
                  onChange={handleChange}
                  disabled={!form.lateSessionEnabled}
                />
                Send next day after Quiet Hours
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className={sectionCardClass}>
        <div className="mb-4 border-b border-gray-200 pb-2">
          <h3 className="text-base font-semibold text-gray-800">Timezone</h3>
        </div>
        <div className="flex flex-col">
          <label htmlFor="timezone" className={labelClass}>
            Timezone
          </label>
          <select
            id="timezone"
            name="timezone"
            value={form.timezone}
            onChange={handleChange}
            className={inputBaseClass}
          >
            {TIMEZONE_OPTIONS.map((timezone) => (
              <option key={timezone} value={timezone}>
                {timezone}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap justify-end items-center gap-2 pt-2">
        <button
          type="submit"
          disabled={saving}
          className="py-2 bg-primary hover:bg-primary/80 transition-all duration-200 ease-linear text-white rounded-md text-sm font-semibold px-4 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          onClick={onClose}
          disabled={saving}
          className="py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-sm font-semibold px-4 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default FollowupSettingsForm;
