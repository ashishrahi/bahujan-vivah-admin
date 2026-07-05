import { VALIDATION_MESSAGES } from "@/constants/validationMessages";

export const validateEmailTemplate = (form: any) => {
  const errors: Record<string, string> = {};

  /* ---------------- TEMPLATE NAME ---------------- */

  if (!form.name?.trim()) {
    errors.name =
      VALIDATION_MESSAGES.TEMPLATE_NAME_REQUIRED;
  } 
  else if (form.name.trim().length < 3) {
    errors.name =
      VALIDATION_MESSAGES.MIN_LENGTH(
        "Template name",
        3
      );
  }

  /* ---------------- EMAIL SUBJECT ---------------- */

  if (!form.subject?.trim()) {
    errors.subject =
      VALIDATION_MESSAGES.EMAIL_SUBJECT_REQUIRED;
  }

  /* ---------------- EMAIL CONTENT ---------------- */

  if (
    !form.htmlBody?.trim() ||
    form.htmlBody === "<p><br></p>"
  ) {
    errors.htmlBody =
      VALIDATION_MESSAGES.EMAIL_CONTENT_REQUIRED;
  }

  return errors;
};