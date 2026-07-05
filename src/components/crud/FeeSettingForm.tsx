"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import ToggleButton from "../common/ToggleButton";
import InfoTooltip from "../common/InfoTooltip";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import {
  validateFeeSetting,
  type FeeSettingFormState,
} from "@/validations/feeSetting.validation";
import { APPLY_ON_OPTIONS, normalizeApplyOn } from "@/utils/normalizeApplyOn";

interface FeeSettingFormProps {
  onClose?: () => void;
  formType: string;
  data?: any;
  setFilteredData?: (data: any) => void;
}

type FeeSettingUIFormState = FeeSettingFormState;

const buildPayload = (form: FeeSettingUIFormState) => {
  const sortOrder =
    form.sortOrder === "" || form.sortOrder === null || form.sortOrder === undefined
      ? 0
      : Number(form.sortOrder);

  const name = String(form.name).trim();
  const codeRaw = String(form.code ?? "").trim();
  const code = codeRaw ? codeRaw.toUpperCase() : undefined;

  const base: Record<string, unknown> = {
    name,
    category: String(form.category ?? "").trim(),
    applyOn: normalizeApplyOn(form.applyOn, "ALL"),
    countryCode: String(form.countryCode ?? "").trim().toUpperCase(),
    feeType: form.feeType,
    description: String(form.description ?? "").trim(),
    sortOrder,
    isActive: form.isActive,
  };

  if (form.feeType === "PERCENTAGE") {
    base.value = Number(form.value);
    base.inrPrice = null;
    base.usdPrice = null;
  } else {
    base.value = null;
    base.inrPrice = Number(form.inrPrice);
    base.usdPrice = Number(form.usdPrice);
  }

  if (code) {
    base.code = code;
  } else {
    base.code = "";
  }

  return base;
};

const FeeSettingForm: React.FC<FeeSettingFormProps> = ({
  onClose,
  formType,
  data,
  setFilteredData,
}) => {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const [form, setForm] = useState<FeeSettingUIFormState>(() => {
    const feeType = (data?.feeType as "FIXED" | "PERCENTAGE") || "FIXED";
    const legacyValue =
      data?.value !== undefined && data?.value !== null ? Number(data.value) : "";
    const inferredInr =
      data?.inrPrice !== undefined && data?.inrPrice !== null
        ? Number(data.inrPrice)
        : data?.currency === "INR"
          ? Number(data?.value ?? 0)
          : 0;
    const inferredUsd =
      data?.usdPrice !== undefined && data?.usdPrice !== null
        ? Number(data.usdPrice)
        : data?.currency === "USD"
          ? Number(data?.value ?? 0)
          : 0;
    return {
      _id: data?._id ?? "",
      name: data?.name ?? "",
      code: data?.code ?? "",
      category: data?.category ?? "",
      applyOn: normalizeApplyOn(data?.applyOn, "ALL") ?? "ALL",
      countryCode: data?.countryCode ?? "",
      feeType,
      value: feeType === "PERCENTAGE" ? legacyValue : "",
      inrPrice: feeType === "FIXED" ? inferredInr : "",
      usdPrice: feeType === "FIXED" ? inferredUsd : "",
      description: data?.description ?? "",
      sortOrder:
        data?.sortOrder !== undefined && data?.sortOrder !== null
          ? Number(data.sortOrder)
          : 0,
      isActive: data?.isActive ?? true,
    };
  });

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const { checked } = e.target as HTMLInputElement;
      setForm((prev) => ({ ...prev, [name]: checked }));
    } else if (name === "feeType") {
      const next = value as "FIXED" | "PERCENTAGE";
      setForm((prev) => ({
        ...prev,
        feeType: next,
        value: next === "PERCENTAGE" ? (prev.value === "" ? "" : Math.min(Number(prev.value), 100)) : "",
        inrPrice: next === "FIXED" ? prev.inrPrice : "",
        usdPrice: next === "FIXED" ? prev.usdPrice : "",
      }));
    } else if (name === "value" || name === "sortOrder") {
      setForm((prev) => ({
        ...prev,
        [name]:
          value === ""
            ? ""
            : name === "sortOrder"
              ? parseInt(value, 10)
              : Number(value),
      }));
    } else if (name === "inrPrice" || name === "usdPrice") {
      setForm((prev) => ({
        ...prev,
        [name]: value === "" ? "" : Number(value),
      }));
    } else if (name === "code") {
      setForm((prev) => ({ ...prev, [name]: value.toUpperCase() }));
    } else if (name === "countryCode") {
      setForm((prev) => ({ ...prev, [name]: value.toUpperCase() }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const inputBaseClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-primary/70 focus:ring-2 focus:ring-primary/15";
  const sectionCardClass = "rounded-xl border border-gray-200 bg-gray-50/40 p-4 md:p-5";
  const labelClass = "text-sm font-semibold text-gray-700";
  const errorClass = "text-red-500 text-sm mt-1";
  const labelWithTooltipClass = "mb-1.5 inline-flex items-center gap-1.5";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = validateFeeSetting(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setIsLoading(true);
    let saveSucceeded = false;

    try {
      const currentEndpoint = endpoints[formType];
      const payload = buildPayload(form);
      const url = form._id ? `${currentEndpoint.update}${form._id}` : currentEndpoint.create;

      const resp: any = form._id
        ? await Put(url, payload as object)
        : await Post(url, payload as object);

      if (resp?.success) {
        const response: any = await Fetch(currentEndpoint.fetchAll);
        if (response?.success) {
          setFilteredData?.(response?.data?.result);
          toast.success(form._id ? "Fee setting updated" : "Fee setting created");
          saveSucceeded = true;
        } else {
          window.location.reload();
        }
      } else {
        const msg = resp?.message || "Failed to save fee setting";
        toast.error(typeof msg === "string" ? msg : "Failed to save fee setting");
      }
    } catch (err) {
      console.error(err);
      const apiErr: any = err;
      const details = apiErr?.response?.data?.error;
      if (Array.isArray(details) && details.length) {
        const mappedErrors: Record<string, string> = {};
        details.forEach((item: any) => {
          const key = item?.path || item?.param;
          const message = item?.msg || item?.message;
          if (key && message && !mappedErrors[key]) {
            mappedErrors[key] = String(message);
          }
        });
        if (Object.keys(mappedErrors).length) {
          setErrors(mappedErrors);
        }
      }
    } finally {
      setIsLoading(false);
      if (saveSucceeded) {
        onClose?.();
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`space-y-5 ${isLoading ? "pointer-events-none opacity-70" : ""}`}
    >
      <div className={sectionCardClass}>
        <div className="mb-4 border-b border-gray-200 pb-2">
          <h3 className="text-base font-semibold text-gray-800">Basic Information</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
          <div className="flex flex-col">
            <label htmlFor="name" className={labelWithTooltipClass}>
              <span className={labelClass}>Name</span>
              <InfoTooltip text="Human readable fee name shown in admin panel." />
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              className={`${inputBaseClass} ${errors.name ? "border-red-500" : ""}`}
            />
            {errors.name && <p className={errorClass}>{errors.name}</p>}
          </div>

          <div className="flex flex-col">
            <label htmlFor="code" className={labelWithTooltipClass}>
              <span className={labelClass}>Code</span>
              <InfoTooltip text="Stable internal key for integrations and future logic. Example: PLATFORM_FEE" />
            </label>
            <input
              type="text"
              id="code"
              name="code"
              value={form.code}
              onChange={handleChange}
              placeholder="e.g. PLATFORM_FEE"
              className={`${inputBaseClass} ${errors.code ? "border-red-500" : ""}`}
            />
            {errors.code && <p className={errorClass}>{errors.code}</p>}
          </div>

          <div className="flex flex-col md:col-span-2">
            <label htmlFor="description" className={labelWithTooltipClass}>
              <span className={labelClass}>Description</span>
              <InfoTooltip text="Internal notes for admins only." />
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              className={`${inputBaseClass} ${errors.description ? "border-red-500" : ""}`}
            />
            {errors.description && <p className={errorClass}>{errors.description}</p>}
          </div>
        </div>
      </div>

      <div className={sectionCardClass}>
        <div className="mb-4 border-b border-gray-200 pb-2">
          <h3 className="text-base font-semibold text-gray-800">Fee Configuration</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
          <div className="flex flex-col">
            <label htmlFor="category" className={labelWithTooltipClass}>
              <span className={labelClass}>Category</span>
              <InfoTooltip text="Used to group fees like Platform, Service, Booking, Cancellation." />
            </label>
            <input
              type="text"
              id="category"
              name="category"
              value={form.category}
              onChange={handleChange}
              placeholder="e.g. PLATFORM, SERVICE"
              className={`${inputBaseClass} ${errors.category ? "border-red-500" : ""}`}
            />
            {errors.category && <p className={errorClass}>{errors.category}</p>}
          </div>

          <div className="flex flex-col">
            <label htmlFor="feeType" className={labelWithTooltipClass}>
              <span className={labelClass}>Fee Type</span>
              <InfoTooltip text="FIXED = flat amount, PERCENTAGE = calculated on subtotal." />
            </label>
            <select
              id="feeType"
              name="feeType"
              value={form.feeType}
              onChange={handleChange}
              className={`${inputBaseClass} ${errors.feeType ? "border-red-500" : ""}`}
            >
              <option value="FIXED">Fixed amount</option>
              <option value="PERCENTAGE">Percentage</option>
            </select>
            {errors.feeType && <p className={errorClass}>{errors.feeType}</p>}
          </div>

          <div className="flex flex-col">
            {form.feeType === "PERCENTAGE" ? (
              <>
                <label htmlFor="value" className={labelWithTooltipClass}>
                  <span className={labelClass}>Value (%)</span>
                  <InfoTooltip text="Percentage fee applied on subtotal amount." />
                </label>
                <input
                  type="number"
                  id="value"
                  name="value"
                  min={0}
                  step={0.01}
                  max={100}
                  value={form.value === "" ? "" : form.value}
                  onChange={handleChange}
                  className={`${inputBaseClass} ${errors.value ? "border-red-500" : ""}`}
                />
                {errors.value && <p className={errorClass}>{errors.value}</p>}
              </>
            ) : (
              <>
                <label htmlFor="inrPrice" className={labelWithTooltipClass}>
                  <span className={labelClass}>INR Price</span>
                  <InfoTooltip text="Flat fee charged for Indian users." />
                </label>
                <input
                  type="number"
                  id="inrPrice"
                  name="inrPrice"
                  min={0}
                  step={0.01}
                  value={form.inrPrice === "" ? "" : form.inrPrice}
                  onChange={handleChange}
                  className={`${inputBaseClass} ${errors.inrPrice ? "border-red-500" : ""}`}
                />
                {errors.inrPrice && <p className={errorClass}>{errors.inrPrice}</p>}
              </>
            )}
          </div>

          {form.feeType === "FIXED" ? (
            <div className="flex flex-col">
              <label htmlFor="usdPrice" className={labelWithTooltipClass}>
                <span className={labelClass}>USD Price</span>
                <InfoTooltip text="Flat fee charged for international users." />
              </label>
              <input
                type="number"
                id="usdPrice"
                name="usdPrice"
                min={0}
                step={0.01}
                value={form.usdPrice === "" ? "" : form.usdPrice}
                onChange={handleChange}
                className={`${inputBaseClass} ${errors.usdPrice ? "border-red-500" : ""}`}
              />
              {errors.usdPrice && <p className={errorClass}>{errors.usdPrice}</p>}
            </div>
          ) : (
            <div className="flex flex-col">
              <span className={labelClass}>INR / USD Prices</span>
              <div className="rounded-lg border border-dashed border-gray-300 bg-gray-100 px-3 py-2.5 text-xs leading-relaxed text-gray-500">
                <p>Percentage fees are auto-calculated based on subtotal.</p>
                <p>Separate INR/USD prices are not required.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={sectionCardClass}>
        <div className="mb-4 border-b border-gray-200 pb-2">
          <h3 className="text-base font-semibold text-gray-800">Applicability Rules</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
          <div className="flex flex-col">
            <label htmlFor="applyOn" className={labelWithTooltipClass}>
              <span className={labelClass}>Apply On</span>
              <InfoTooltip text="Where this fee applies: ALL, SESSION, COURSE, or PLAN." />
            </label>
            <select
              id="applyOn"
              name="applyOn"
              value={form.applyOn}
              onChange={handleChange}
              className={`${inputBaseClass} ${errors.applyOn ? "border-red-500" : ""}`}
            >
              {APPLY_ON_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {errors.applyOn && <p className={errorClass}>{errors.applyOn}</p>}
          </div>

          <div className="flex flex-col">
            <label htmlFor="countryCode" className={labelWithTooltipClass}>
              <span className={labelClass}>Country Code</span>
              <InfoTooltip text="Optional country-specific rule. Example: IN, US, AE." />
            </label>
            <input
              type="text"
              id="countryCode"
              name="countryCode"
              value={form.countryCode}
              onChange={handleChange}
              placeholder="e.g. IN, US"
              className={`${inputBaseClass} ${errors.countryCode ? "border-red-500" : ""}`}
            />
            {errors.countryCode && <p className={errorClass}>{errors.countryCode}</p>}
          </div>

          <div className="flex flex-col">
            <label htmlFor="sortOrder" className={labelWithTooltipClass}>
              <span className={labelClass}>Sort Order / Priority</span>
              <InfoTooltip text="Lower number runs/displays first." />
            </label>
            <input
              type="number"
              id="sortOrder"
              name="sortOrder"
              value={form.sortOrder === "" ? "" : form.sortOrder}
              onChange={handleChange}
              className={`${inputBaseClass} ${errors.sortOrder ? "border-red-500" : ""}`}
            />
            {errors.sortOrder && <p className={errorClass}>{errors.sortOrder}</p>}
          </div>
        </div>
      </div>

      <div className={sectionCardClass}>
        <div className="mb-4 border-b border-gray-200 pb-2">
          <h3 className="text-base font-semibold text-gray-800">Status</h3>
        </div>
        <div className="flex flex-col">
          <label className={labelWithTooltipClass}>
            <span className={labelClass}>Active</span>
            <InfoTooltip text="Turn fee on or off without deleting it." />
          </label>
          <ToggleButton setState={setForm} data={form.isActive} />
        </div>
      </div>

      <div className="sticky bottom-0 z-10 mt-2 border-t border-gray-200 bg-white/95 backdrop-blur px-1 pt-4">
        <div className="flex flex-wrap justify-end items-center gap-2">
        <button
          type="submit"
            className="py-2 bg-primary hover:bg-primary/80 transition-all duration-200 ease-linear text-white rounded-md text-sm font-semibold px-4"
        >
          {isLoading ? "Saving..." : form._id ? "Update" : "Save"}
        </button>
        <button
          type="button"
          onClick={onClose}
            className="py-2 bg-red-600 hover:bg-red-700 transition-all duration-200 ease-linear text-white rounded-md text-sm font-semibold px-4"
        >
          Cancel
        </button>
        </div>
      </div>
    </form>
  );
};

export default FeeSettingForm;
