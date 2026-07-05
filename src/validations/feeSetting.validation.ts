import { normalizeApplyOn } from "@/utils/normalizeApplyOn";

export type FeeSettingFormState = {
  _id: string;
  name: string;
  code: string;
  category: string;
  applyOn: string;
  countryCode: string;
  feeType: "FIXED" | "PERCENTAGE";
  value: number | "";
  inrPrice: number | "";
  usdPrice: number | "";
  description: string;
  sortOrder: number | "";
  isActive: boolean;
};

export const validateFeeSetting = (form: FeeSettingFormState) => {
  const errors: Record<string, string> = {};

  const name = String(form.name ?? "").trim();
  if (!name) {
    errors.name = "Name is required";
  } else if (name.length > 200) {
    errors.name = "Name cannot exceed 200 characters";
  }

  const code = String(form.code ?? "").trim();
  if (code) {
    if (code.length > 64) {
      errors.code = "Code cannot exceed 64 characters";
    } else if (!/^[A-Z0-9_]+$/i.test(code)) {
      errors.code = "Code may only contain letters, numbers, and underscores";
    }
  }

  const category = String(form.category ?? "").trim();
  if (category.length > 100) {
    errors.category = "Category cannot exceed 100 characters";
  }

  const applyOn = String(form.applyOn ?? "").trim();
  if (!normalizeApplyOn(applyOn)) {
    errors.applyOn = "Apply on must be one of: ALL, SESSION, COURSE, PLAN";
  }

  const countryCode = String(form.countryCode ?? "").trim();
  if (countryCode.length > 10) {
    errors.countryCode = "Country code cannot exceed 10 characters";
  } else if (countryCode && !/^[A-Za-z]+$/.test(countryCode)) {
    errors.countryCode = "Country code may only contain letters";
  }

  if (form.feeType !== "FIXED" && form.feeType !== "PERCENTAGE") {
    errors.feeType = "Fee type is required";
  }

  if (form.feeType === "PERCENTAGE") {
    if (form.value === "" || form.value === null || form.value === undefined) {
      errors.value = "Value is required";
    } else {
      const n = Number(form.value);
      if (Number.isNaN(n) || n < 0) {
        errors.value = "Value must be a non-negative number";
      } else if (n > 100) {
        errors.value = "Percentage value cannot exceed 100";
      }
    }
  } else if (form.feeType === "FIXED") {
    const inr = Number(form.inrPrice);
    const usd = Number(form.usdPrice);
    if (form.inrPrice === "" || Number.isNaN(inr) || inr < 0) {
      errors.inrPrice = "INR price must be a non-negative number";
    }
    if (form.usdPrice === "" || Number.isNaN(usd) || usd < 0) {
      errors.usdPrice = "USD price must be a non-negative number";
    }
  }

  const desc = String(form.description ?? "");
  if (desc.length > 2000) {
    errors.description = "Description cannot exceed 2000 characters";
  }

  if (form.sortOrder !== "" && form.sortOrder !== null && form.sortOrder !== undefined) {
    const s = Number(form.sortOrder);
    if (Number.isNaN(s) || !Number.isInteger(s)) {
      errors.sortOrder = "Sort order must be a whole number";
    }
  }

  return errors;
};
