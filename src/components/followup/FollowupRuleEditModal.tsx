"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import InfoTooltip from "@/components/common/InfoTooltip";
import Modal from "@/components/common/Modal";
import ToggleButton from "@/components/common/ToggleButton";
import { endpoints } from "@/data/endpoints";
import {
  FOLLOWUP_CONCERN_KEYS,
  FOLLOWUP_DELAY_UNITS,
  ConcernTemplateOverrides,
  FollowupDelayUnit,
  FollowupRuleRow,
  FollowupStep,
} from "@/data/followup";
import { formatFollowupConcernLabel } from "@/components/followup/followupDisplay";
import { Fetch, Patch, Post } from "@/hooks/apiUtils";

type TemplateOption = {
  templateKey: string;
  label: string;
};

type FollowupRuleEditModalProps = {
  open: boolean;
  rule: FollowupRuleRow | null;
  existingRules: FollowupRuleRow[];
  availableSteps: FollowupStep[];
  onClose: () => void;
  onSuccess: (saved: FollowupRuleRow) => Promise<void>;
};

type RuleFormState = {
  step: FollowupStep | "";
  templateKey: string;
  delayValue: string;
  delayUnit: FollowupDelayUnit;
  isEnabled: boolean;
  description: string;
  concernTemplateOverrides: ConcernTemplateOverrides;
};

const buildEmptyConcernOverrides = (): ConcernTemplateOverrides => {
  const overrides: ConcernTemplateOverrides = {};
  for (const concernKey of FOLLOWUP_CONCERN_KEYS) {
    overrides[concernKey] = "";
  }
  return overrides;
};

const defaultFormState = (): RuleFormState => ({
  step: "",
  templateKey: "",
  delayValue: "0",
  delayUnit: "days",
  isEnabled: true,
  description: "",
  concernTemplateOverrides: buildEmptyConcernOverrides(),
});

const inputClassName =
  "p-2 sm:p-2.5 border border-gray-300 rounded-lg outline-none text-sm sm:text-base w-full";

const labelClassName =
  "mb-1 sm:mb-2 font-semibold text-gray-700 text-sm sm:text-base";

const FollowupRuleEditModal = ({
  open,
  rule,
  existingRules,
  availableSteps,
  onClose,
  onSuccess,
}: FollowupRuleEditModalProps) => {
  const isEditMode = Boolean(rule?._id);
  const [form, setForm] = useState<RuleFormState>(defaultFormState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [templatesLoading, setTemplatesLoading] = useState(false);
  const [templateOptions, setTemplateOptions] = useState<TemplateOption[]>([]);

  const resetForm = useCallback(() => {
    if (rule) {
      setForm({
        step: rule.step,
        templateKey: rule.templateKey ?? rule.whatsappTemplateKey ?? "",
        delayValue: String(rule.delayValue ?? 0),
        delayUnit: rule.delayUnit ?? "days",
        isEnabled: rule.isEnabled ?? true,
        description: rule.description ?? "",
        concernTemplateOverrides: {
          ...buildEmptyConcernOverrides(),
          ...(rule.concernTemplateOverrides ?? {}),
        },
      });
    } else {
      setForm(defaultFormState());
    }
    setErrors({});
  }, [rule]);

  useEffect(() => {
    if (!open) return;
    resetForm();
  }, [open, resetForm]);

  const loadTemplates = useCallback(async () => {
    setTemplatesLoading(true);
    try {
      const response: any = await Fetch(endpoints.WhatsappTemplate.fetchAll, {
        limit: 200,
      });
      const rows = (response?.data?.result ?? response?.data ?? []) as any[];

      const options = rows
        .map((item) => {
          const templateKey = String(item.templateKey ?? "").trim();
          if (!templateKey) return null;

          const label = item.templateName
            ? `${item.templateName} (${templateKey})`
            : templateKey;

          return { templateKey, label };
        })
        .filter(Boolean) as TemplateOption[];

      setTemplateOptions(options);
    } catch {
      setTemplateOptions([]);
      toast.error("Failed to load templates");
    } finally {
      setTemplatesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    void loadTemplates();
  }, [open, loadTemplates]);

  const takenSteps = useMemo(() => {
    const taken = new Set<string>();
    for (const existing of existingRules) {
      if (isEditMode && existing._id === rule?._id) continue;
      taken.add(existing.step);
    }
    return taken;
  }, [existingRules, isEditMode, rule?._id]);

  const selectableSteps = useMemo(() => {
    if (isEditMode) {
      return availableSteps;
    }

    return availableSteps.filter((step) => !takenSteps.has(step));
  }, [availableSteps, isEditMode, takenSteps]);

  const validate = () => {
    const nextErrors: Record<string, string> = {};

    if (!form.step) {
      nextErrors.step = "Follow-up step is required";
    }

    if (!form.templateKey.trim()) {
      nextErrors.templateKey = "Template is required";
    }

    const delayValue = Number(form.delayValue);
    if (form.delayValue.trim() === "" || !Number.isFinite(delayValue)) {
      nextErrors.delayValue = "Delay value is required";
    } else if (delayValue < 0) {
      nextErrors.delayValue = "Delay cannot be negative";
    }

    if (!form.delayUnit) {
      nextErrors.delayUnit = "Delay unit is required";
    }

    if (!isEditMode && form.step && takenSteps.has(form.step)) {
      nextErrors.step = `A rule already exists for ${form.step}`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleClose = () => {
    if (submitting) return;
    onClose();
  };

  const showConcernOverrides = form.step === "DAY_20";

  const buildConcernOverridesPayload = () =>
    Object.fromEntries(
      Object.entries(form.concernTemplateOverrides).filter(([, value]) =>
        value.trim()
      )
    );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    const basePayload = {
      templateKey: form.templateKey.trim(),
      delayValue: Number(form.delayValue),
      delayUnit: form.delayUnit,
      isEnabled: form.isEnabled,
      description: form.description.trim(),
    };

    const payload = isEditMode
      ? {
          ...basePayload,
          ...(showConcernOverrides
            ? { concernTemplateOverrides: buildConcernOverridesPayload() }
            : {}),
        }
      : {
          step: form.step,
          channel: "whatsapp",
          ...basePayload,
          ...(showConcernOverrides
            ? { concernTemplateOverrides: buildConcernOverridesPayload() }
            : {}),
        };

    setSubmitting(true);
    try {
      const response: any = isEditMode
        ? await Patch(`${endpoints.Followup.rulesItem}/${rule?._id}`, payload)
        : await Post(endpoints.Followup.rules, payload);

      if (!response?.success) {
        toast.error(response?.message || "Failed to save follow-up rule");
        return;
      }

      const saved = response.data as FollowupRuleRow;
      await onSuccess(saved);
      onClose();
      toast.success(
        isEditMode ? "Follow-up rule updated" : "Follow-up rule created"
      );
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to save follow-up rule"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      formtype={isEditMode ? "Edit Followup Rule" : "Add Followup Rule"}
      isVisible={open}
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit} className="w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          <div className="flex flex-col col-span-1 sm:col-span-2 lg:col-span-3">
            <label htmlFor="followup-rule-step" className={labelClassName}>
              Followup Step <span className="text-red-500">*</span>{" "}
              <InfoTooltip text="Select when this follow-up should run in the post-session journey. Example: DAY_0, DAY_1, DAY_20, DAY_60, MONTH_3, MONTH_6." />
            </label>
            <select
              id="followup-rule-step"
              value={form.step}
              disabled={submitting || isEditMode}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  step: e.target.value as FollowupStep,
                }))
              }
              className={inputClassName}
            >
              <option value="">Select step</option>
              {selectableSteps.map((step) => (
                <option key={step} value={step}>
                  {step}
                </option>
              ))}
            </select>
            {errors.step && (
              <p className="text-red-500 text-xs mt-1" role="alert">
                {errors.step}
              </p>
            )}
          </div>

          <div className="flex flex-col col-span-1 sm:col-span-2 lg:col-span-3">
            <label htmlFor="followup-rule-template" className={labelClassName}>
              WhatsApp Template <span className="text-red-500">*</span>{" "}
              <InfoTooltip text="Select the WhatsApp message template that will be sent when this rule executes." />
            </label>
            <select
              id="followup-rule-template"
              value={form.templateKey}
              disabled={submitting || templatesLoading}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, templateKey: e.target.value }))
              }
              className={`${inputClassName} transition ${
                errors.templateKey
                  ? "border-red-500 ring-2 ring-red-200"
                  : "border-gray-300"
              }`}
            >
              <option value="">
                {templatesLoading ? "Loading templates…" : "Select template"}
              </option>
              {templateOptions.map((option) => (
                <option key={option.templateKey} value={option.templateKey}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.templateKey && (
              <p className="text-red-500 text-xs mt-1" role="alert">
                {errors.templateKey}
              </p>
            )}
          </div>

          {showConcernOverrides && (
            <div className="flex flex-col col-span-1 sm:col-span-2 lg:col-span-3">
              <label className={labelClassName}>
                Concern Template Overrides{" "}
                <InfoTooltip text="Optional per-concern WhatsApp templates for DAY_20. When set, users mapped to a concern receive that template instead of the default DAY_20 template." />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border border-gray-200 rounded-lg p-3">
                {FOLLOWUP_CONCERN_KEYS.map((concernKey) => (
                  <div key={concernKey} className="flex flex-col">
                    <label
                      htmlFor={`followup-rule-concern-${concernKey}`}
                      className="mb-1 text-xs font-medium text-gray-600"
                    >
                      {formatFollowupConcernLabel(concernKey)}
                    </label>
                    <select
                      id={`followup-rule-concern-${concernKey}`}
                      value={form.concernTemplateOverrides[concernKey] ?? ""}
                      disabled={submitting || templatesLoading}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          concernTemplateOverrides: {
                            ...prev.concernTemplateOverrides,
                            [concernKey]: e.target.value,
                          },
                        }))
                      }
                      className={inputClassName}
                    >
                      <option value="">Use default template</option>
                      {templateOptions.map((option) => (
                        <option
                          key={`${concernKey}-${option.templateKey}`}
                          value={option.templateKey}
                        >
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col col-span-1">
            <label
              htmlFor="followup-rule-delay-value"
              className={labelClassName}
            >
              Delay Value <span className="text-red-500">*</span>{" "}
              <InfoTooltip text="Enter the numeric amount of time to wait before sending this follow-up. Example: 0, 2, 5, 30." />
            </label>
            <input
              id="followup-rule-delay-value"
              type="number"
              min={0}
              step={1}
              value={form.delayValue}
              disabled={submitting}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, delayValue: e.target.value }))
              }
              className={inputClassName}
            />
            {errors.delayValue && (
              <p className="text-red-500 text-xs mt-1" role="alert">
                {errors.delayValue}
              </p>
            )}
          </div>

          <div className="flex flex-col col-span-1">
            <label htmlFor="followup-rule-delay-unit" className={labelClassName}>
              Delay Unit <span className="text-red-500">*</span>{" "}
              <InfoTooltip text="Select the unit for Delay Value. Examples: 0 + Days = Immediately, 2 + Hours = After 2 hours, 5 + Days = After 5 days, 30 + Minutes = After 30 minutes." />
            </label>
            <select
              id="followup-rule-delay-unit"
              value={form.delayUnit}
              disabled={submitting}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  delayUnit: e.target.value as FollowupDelayUnit,
                }))
              }
              className={inputClassName}
            >
              {FOLLOWUP_DELAY_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit.charAt(0).toUpperCase() + unit.slice(1)}
                </option>
              ))}
            </select>
            {errors.delayUnit && (
              <p className="text-red-500 text-xs mt-1" role="alert">
                {errors.delayUnit}
              </p>
            )}
          </div>

          <div className="flex flex-col col-span-1 sm:col-span-2 lg:col-span-3">
            <label className={labelClassName}>
              Status{" "}
              <InfoTooltip text="Enable or disable this follow-up rule. Disabled rules remain saved but will not execute or send messages." />
            </label>
            <div className="mt-1">
              <ToggleButton
                setState={setForm}
                data={form.isEnabled}
                formkey="isEnabled"
              />
            </div>
          </div>

          <div className="flex flex-col col-span-1 sm:col-span-2 lg:col-span-3">
            <label
              htmlFor="followup-rule-description"
              className={labelClassName}
            >
              Description{" "}
              <InfoTooltip text="Optional notes for administrators explaining the purpose of this rule. This field is for internal use only and is not sent to users." />
            </label>
            <textarea
              id="followup-rule-description"
              value={form.description}
              disabled={submitting}
              rows={3}
              placeholder="Optional notes about this rule"
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              className={`${inputClassName} resize-y min-h-[5rem]`}
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-start mt-4 gap-2 sm:gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto py-2 bg-primary hover:bg-primary/70 text-white rounded-md text-sm sm:text-lg px-4 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Saving..." : isEditMode ? "Update" : "Save"}
            <sup>+</sup>
          </button>

          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            className="w-full sm:w-auto py-2 bg-red-600 text-white rounded-md text-sm sm:text-lg px-4 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default FollowupRuleEditModal;
