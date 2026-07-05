export const VALIDATION_MESSAGES = {

  /* ---------------- COMMON ---------------- */

  REQUIRED: "This field is required.",

  MIN_LENGTH: (field: string, length: number) =>
    `${field} must be at least ${length} characters long.`,

  GREATER_THAN_ZERO: (field: string) =>
    `${field} must be greater than 0.`,

  NEGATIVE_NOT_ALLOWED: (field: string) =>
    `${field} cannot be negative.`,

  INVALID_FORMAT: (field: string) =>
    `Invalid ${field} format.`,

  /* ---------------- EMAIL TEMPLATE ---------------- */

  TEMPLATE_NAME_REQUIRED:
    "Please enter a template name.",

  EMAIL_SUBJECT_REQUIRED:
    "Please enter an email subject.",

  EMAIL_CONTENT_REQUIRED:
    "Please provide email content.",

  /* ---------------- WHATSAPP TEMPLATE ---------------- */

  MESSAGE_NAME_REQUIRED:
    "Please enter a message name.",

  TEMPLATE_KEY_REQUIRED:
    "Please enter WhatsApp template ID.",

  TEMPLATE_KEY_INVALID:
    "Template ID can only contain letters, numbers and underscores.",

  BROADCAST_NAME_REQUIRED:
    "Please enter the broadcast ID from WATI.",

  /* ---------------- AUTOMATION RULE ---------------- */

  AUTOMATION_NAME_REQUIRED:
    "Please enter an automation name.",

  PRIORITY_INVALID:
    "Run order must be 1 or greater.",

  TRIGGER_VALUE_INVALID:
    "Please enter a value greater than 0.",

  RETRY_INVALID:
    "Retry attempts cannot be negative.",

  EMAIL_TEMPLATE_REQUIRED:
    "Please select an email template.",

  DISCOUNT_REQUIRED:
    "Please enter a discount percentage.",

  DISCOUNT_RANGE:
    "Discount must be between 1% and 100%.",

  DATE_INVALID:
    "End date must be after the start date.",

};