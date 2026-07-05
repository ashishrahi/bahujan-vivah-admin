export const PERMISSIONS = {
  DASHBOARD: "Dashboard",
  TRANSACTIONS: "Transactions",
  ADMIN: "Admin",
  USERS: "Users",
  THERAPIST: "Therapist",
  BLOGS: "Blogs",
  CONTACT_US: "ContactUs",
  SEO: "SEO",
  FAQS: "FAQs",
  FAQ_QUERY: "FaqQuery",
  SPECIALIST: "Specialist",
  REVIEWS: "Reviews",
  PACKAGES: "Packages",
  CHAT: "Chat",
  REFUNDS: "Refunds",
  BLOGS_CATEGORY: "Blogs Category",
  COUPONS: "Coupons",
  MONETISATION: "Monetisation",
  CORPORATE: "Corporate",
  UP_SELL_FORM: "UpSellForm",
  AUTOMATION_RULE: "AutomationRule",
  EMAIL_TEMPLATE: "EmailTemplate",
  AUTOMATION_LOG: "AutomationLog",
  CRON: "Cron",
  WHATSAPP_TEMPLATE: "WhatsappTemplate",
  EVENT_TYPE: "EventType",
  EVENT_LOG: "EventLog",
  THERAPY_NOTES: "TherapyNotes",
  FEE_SETTING: "FeeSetting",
  MANAGE_SETTINGS: "ManageSettings",
} as const;

export const SETTINGS_ROUTE_PREFIX = "/dashboard/settings";

export const isSettingsRoute = (pathname: string) =>
  pathname === SETTINGS_ROUTE_PREFIX ||
  pathname.startsWith(`${SETTINGS_ROUTE_PREFIX}/`);

export const hasPermission = (
  permissions: string[] | undefined,
  permission: string
) => Boolean(permissions?.includes(permission));

export const getPermissionLabel = (permission: string) => {
  if (permission === PERMISSIONS.MANAGE_SETTINGS) return "Manage Settings";
  return `Manage ${permission}`;
};
