import { VALIDATION_MESSAGES } from "@/constants/validationMessages";

export const validateWhatsappTemplate = (form: any) => {
  const errors: Record<string, string> = {};

  /* ---------------- TEMPLATE NAME ---------------- */

  if (!form.templateName?.trim()) {
    errors.templateName =
      VALIDATION_MESSAGES.MESSAGE_NAME_REQUIRED;
  } 
  else if (form.templateName.trim().length < 3) {
    errors.templateName =
      VALIDATION_MESSAGES.MIN_LENGTH("Message name", 3);
  }


  /* ---------------- TEMPLATE ID ---------------- */

  if (!form.templateId?.trim()) {
    errors.templateId = "WhatsApp Template ID is required";
  }

  /* ---------------- BROADCAST NAME ---------------- */

  if (!form.broadcastName?.trim()) {
    errors.broadcastName =
      VALIDATION_MESSAGES.BROADCAST_NAME_REQUIRED;
  }

  /* ---------------- ENDPOINT ---------------- */

  if (!form.endpoint?.trim()) {
    errors.endpoint = "Endpoint URL is required";
  }

  /* ---------------- CATEGORY ---------------- */

  if (!form.category?.trim()) {
    errors.category = "Category is required";
  }

  return errors;
};