import { VALIDATION_MESSAGES } from "@/constants/validationMessages";

export const validateAutomationRule = (form: any) => {
  const errors: Record<string, string> = {};

  /* ---------------- AUTOMATION NAME ---------------- */

  if (!form.ruleName?.trim()) {
    errors.ruleName =
      VALIDATION_MESSAGES.AUTOMATION_NAME_REQUIRED;
  } 
  else if (form.ruleName.trim().length < 3) {
    errors.ruleName =
      VALIDATION_MESSAGES.MIN_LENGTH(
        "Automation name",
        3
      );
  }

  /* ---------------- RUN ORDER ---------------- */

  if (form.priority < 1) {
    errors.priority =
      VALIDATION_MESSAGES.PRIORITY_INVALID;
  }

  /* ---------------- TRIGGER VALUE ---------------- */

  if (form.triggerType === "REGISTERED_NO_PURCHASE_DAYS") {
    const n = Number(form.triggerValue);
    if (!Number.isFinite(n) || n < 1) {
      errors.triggerValue =
        "Trigger value (days) is required and must be at least 1 for REGISTERED_NO_PURCHASE_DAYS";
    }
  } else if (form.triggerType === "RENEWAL") {
    const n = Number(form.triggerValue);

    if (!Number.isInteger(n) || n < 1) {
      errors.triggerValue =
        "Remaining sessions threshold must be at least 1";
    }
  } else if (
    form.triggerType !== "RENEWAL" &&
    form.triggerValue < 1
  ) {
    errors.triggerValue =
      VALIDATION_MESSAGES.TRIGGER_VALUE_INVALID;
  }

  /* ---------------- RETRY ATTEMPTS ---------------- */

  if (form.maxRetry < 0) {
    errors.maxRetry =
      VALIDATION_MESSAGES.RETRY_INVALID;
  }

  /* ---------------- EMAIL TEMPLATE ---------------- */

  if (
    form.actions?.email &&
    !form.emailTemplateId
  ) {
    errors.emailTemplateId =
      VALIDATION_MESSAGES.EMAIL_TEMPLATE_REQUIRED;
  }

  /* ---------------- COUPON DISCOUNT ---------------- */

  if (form.actionType === "COUPON") {

    if (!form.discountPercent) {
      errors.discountPercent =
        VALIDATION_MESSAGES.DISCOUNT_REQUIRED;
    } 
    else if (
      form.discountPercent < 1 ||
      form.discountPercent > 100
    ) {
      errors.discountPercent =
        VALIDATION_MESSAGES.DISCOUNT_RANGE;
    }

  }

  /* ---------------- DATE VALIDATION ---------------- */

  if (form.startsAt && form.expiresAt) {

    if (
      new Date(form.startsAt) >
      new Date(form.expiresAt)
    ) {
      errors.expiresAt =
        VALIDATION_MESSAGES.DATE_INVALID;
    }

  }

  /* ---------------- WHATSAPP TEMPLATE ---------------- */
  if (
    form.actions?.whatsapp &&
    !form.whatsappTemplateKey
  ) {
    errors.whatsappTemplateKey =
      "WhatsApp template is required";
  }

  return errors;
};