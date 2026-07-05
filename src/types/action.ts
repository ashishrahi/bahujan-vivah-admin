export interface FormType {
  _id: string;
  ruleName: string;
  priority: number;
  triggerType: string;
  triggerValue: number;

  emailTemplateId?: string;
  whatsappTemplateKey?: string;
  couponId?: string;

  maxRetry: number;
  startsAt?: string;
  expiresAt?: string;
  isActive: boolean;

  // ✅ ADD THIS
  targetType?: "ALL" | "SELECTED";
  targetUsers?: string[];

  actions: {
    email: boolean;
    whatsapp: boolean;
    coupon: boolean;
    aiReport: boolean;
  };
}

export interface ActionsType {
  email: boolean;
  whatsapp: boolean;
  coupon: boolean;
  aiReport: boolean;
}