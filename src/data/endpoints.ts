"use client";
const operations = {
  read: true, // to get data using ID
  create: true, // to create a new instance
  update: true, // to update existing instance
  delete: true, // to delete existing instance
  viewOnly: false, // to view only instance
};

type EndpointConfig = {
  create: string;
  read: string;
  update: string;
  delete: string;
  fetchAll: string;
  dashboard?: string;
  cancel?: string;
  analytics?: string;
  analyticsTemplates?: string;
  rules?: string;
  rulesSteps?: string;
  rulesItem?: string;
  management?: string;
  settings?: string;
  deliveryHistory?: string;
  operations?: any;
  toggleStatus?: string;
};

type Endpoints = Record<string, EndpointConfig> & {
  Followup: EndpointConfig & {
    cancel: string;
    dashboard: string;
    analytics: string;
    analyticsTemplates: string;
    rules: string;
    rulesSteps: string;
    rulesItem: string;
    management: string;
    settings: string;
    deliveryHistory: string;
  };
};

export const endpoints: Endpoints = {
  Blog: {
    create: "admin/blogs/create", // to create a blog
    read: "admin/blogs/get-blog/", // to get a blog
    update: `admin/blogs/update/`, // to update a blog
    delete: "admin/blogs/delete/", // to delete a blog
    fetchAll: "admin/blogs/all", // to fetch all blogs
    operations: operations,
  },
  Coupon: {
    create: "admin/coupon/create", // to create a coupon
    read: "admin/coupon/edit/", // to get a coupon
    update: `admin/coupon/update/`, // to update a coupon
    delete: "admin/coupon/delete/", // to delete a coupon
    fetchAll: "admin/coupon/list", // to fetch all coupons
    operations: operations,
  },
  Offer: {
    create: "admin/Offer/create", // to create a Offer
    read: "admin/Offer/get/", // to get a Offer
    update: `admin/Offer/update/`, // to update a Offer
    delete: "admin/Offer/delete/", // to delete a Offer
    fetchAll: "admin/Offer/all", // to fetch all Offers
    operations: operations,
  },
  MetaData: {
    create: "admin/seo/create", // to create a MetaData
    read: "admin/seo/seo-data/", // to get a MetaData
    update: `admin/seo/update/`, // to update a MetaData
    delete: "admin/seo/delete/", // to delete a MetaData
    fetchAll: "admin/seo/list-seo-data", // to fetch all MetaData
    operations: operations,
  },
  User: {
    create: "admin/user/create", // to create a user
    delete: "", // to delete a user
    update: "admin/user/update/", // to update a user
    read: "admin/user/get-user-details/", // to get a user
    fetchAll: "admin/user/user-list", // to fetch all Users
    operations: {
      ...operations,
      delete: false,
    },
  },
  Admin: {
    create: "admin/user/create", // to create a user
    delete: "admin/user/delete/", // to delete a user
    update: "admin/user/update/", // to update a user
    read: "admin/user/get-admin-details/", // to get a user
    fetchAll: "admin/user/admin-list", // to fetch all Users
    operations: operations,
  },
  Faq: {
    read: "admin/faq/edit/", // to get a Faqs
    create: "admin/faq/store", // to create a Faqs
    update: `admin/faq/update/`, // to update a Faqs
    delete: "admin/faq/delete/", // to delete a Faqs
    fetchAll: "admin/faq/all", // to fetch all Faqs
    operations: operations,
  },
  Contact: {
    create: "",
    delete: "",
    read: "admin/contact-us/edit/", // to get a contacts
    update: "admin/contact-us/update-status/", // to update a contacts
    fetchAll: "admin/contact-us/query-list", // to fetch all contacts
    operations: { ...operations, create: false, viewOnly: true, delete: false },
  },
  FaqQuery: {
    create: "",
    delete: "",
    read: "admin/faq-query/edit/", // to get a FAQ query
    update: "admin/faq-query/update-status/", // to update a FAQ query
    fetchAll: "admin/faq-query/query-list", // to fetch all FAQ queries
    operations: { ...operations, create: false, viewOnly: true, delete: false },
  },
  Enquiry: {
    create: "",
    delete: "public/cta/delete/",
    read: "public/cta/get-by-id/", // to get a enquires
    update: "public/cta/edit/", // to update a enquires
    fetchAll: "public/cta/get-list", // to fetch all enquires
    operations: { ...operations, create: false, viewOnly: true },
  },
  Therapist: {
    create: "admin/therapist/register", // to create a Therapist
    delete: "admin/therapist/delete/", // to delete a Therapist
    read: "admin/therapist/get-therapist/", // to get a therapists
    update: "admin/therapist/update-profile", // to update a therapists
    fetchAll: "admin/therapist/therapists-list", // to fetch all therapists
    operations: operations,
  },
  Specialization: {
    create: "admin/specialization/create", // to create a specialization
    delete: "admin/specialization/delete/", // to delete a specialization
    read: "admin/specialization/get/", // to get a specializations
    update: "admin/specialization/update/", // to update a specializations
    fetchAll: "admin/specialization/all", // to fetch all specializations
    operations: operations,
  },
  Monetisation: {
    create: "admin/monetize/create", // to create a specialization
    delete: "admin/monetize/delete/", // to delete a specialization
    read: "admin/monetize/get-by-id/", // to get a specializations
    update: "admin/monetize/update/", // to update a specializations
    fetchAll: "admin/monetize/get-all", // to fetch all monetize
    operations: operations,
  },
  Package: {
    create: "admin/course/create", // to create a course
    delete: "admin/course/delete/", // to delete a course
    read: "admin/course/get/", // to get a courses
    update: "admin/course/update/", // to update a courses
    fetchAll: "admin/course/course_list", // to fetch all courses
    operations: operations,
  },
  BlogCategory: {
    create: "admin/blog-category/create", // to create a blog category
    delete: "admin/blog-category/delete/", // to delete a blog category
    read: "admin/blog-category/get/", // to get a blog category
    update: "admin/blog-category/update/", // to update a blog category
    fetchAll: "admin/blog-category/all", // to fetch all blog category
    operations: operations,
  },
  Review: {
    create: "", // to create a reviews
    delete: "public/reviews/delete/", // to delete a reviews
    read: "public/reviews/get/", // to get a reviewss
    update: "public/reviews/update/", // to update a reviewss
    fetchAll: "public/reviews/all", // to fetch all reviewss
    operations: { ...operations, create: false },
  },
  Transaction: {
    create: "", // to create a Transaction
    delete: "", // to delete a Transaction
    read: "", // to get a therapists
    update: "", // to update a therapists
    fetchAll: "admin/transactions/list", // to fetch all therapists
    operations: { ...operations, create: false, delete: false, viewOnly: true },
  },
  Refunds: {
    create: "", // to create a refund
    delete: "admin/refund/delete/", // to delete a refund
    read: "admin/refund/get-by-id/", // to get a refund
    update: "admin/refund/edit/", // to update a refund
    fetchAll: "admin/refund/get-list", // to fetch all refund
    operations: { ...operations, create: false },
  },
  Dashboard: {
    create: "admin/therapist/register", // to create a Transaction
    delete: "", // to delete a Transaction
    read: "", // to get a therapists
    update: "admin/faq/update/", // to update a therapists
    fetchAll: "admin/transactions/total-sales-list", // to fetch all therapists
    operations: { ...operations, create: false, delete: false, viewOnly: true },
  },
  Conversation: {
    create: "",
    delete: "",
    update: "",
    read: "admin/get-chat-history/", // to get a single conversations
    fetchAll: "admin/get-chat-list", // to fetch all conversations
    operations: { ...operations, create: false, delete: false, viewOnly: true },
  },
  Company: {
    create: "admin/organization/register", // to create a organization
    read: "admin/organization/get/", // to get a organization
    update: `admin/organization/update/`, // to update a organization
    delete: "admin/organization/delete/", // to delete a organization
    fetchAll: "admin/organization/all", // to fetch all organizations
    operations: operations,
  },
  Corporate_Package: {
    create: "admin/corp-package/create", // to create a organization
    read: "admin/corp-package/get/", // to get a organization
    update: `admin/corp-package/update/`, // to update a organization
    delete: "admin/corp-package/delete/", // to delete a organization
    fetchAll: "admin/corp-package/get-all", // to fetch all organizations
    operations: operations,
  },
  Corporate_User: {
    create: "admin/user/create", // to create a user
    delete: "", // to delete a user
    update: "admin/user/update/", // to update a user
    read: "admin/corporate/details/", // to get a user
    fetchAll: "corp-admin/corp-user-by-company", // to fetch all Users
    operations: {
      ...operations,
      delete: false,
      create: false,
    },
  },
  // upsell plan
  UpSellForm: {
    create: "admin/upsell-plan/", // to create a plan
    read: "admin/upsell-plan/", // to get a plan
    update: `admin/upsell-plan/`, // to update a plan
    delete: "admin/upsell-plan/", // to delete a plan
    fetchAll: "admin/upsell-plan/", // to fetch all plan
    operations: operations,
  },
  Corporate_Admin: {
    create: "admin/corporate/admin-register", // to create a user
    delete: "admin/corporate/delete-user/", // to delete a user
    update: "admin/user/update/", // to update a user
    read: "admin/corporate/details/", // to get a user
    fetchAll: "admin/corporate/all-corp-admin", // to fetch all Users
    operations: operations,
  },
  Cron: {
    create: "",
    read: "admin/crons/",
    update: "admin/crons/revenue-cron",
    delete: "",
    fetchAll: "admin/crons",
    operations: operations,
  },
  FollowupManagement: {
    create: "",
    read: "admin/followup/management/",
    update: "admin/followup/management",
    delete: "",
    fetchAll: "admin/followup/management/list",
    operations: {
      read: true,
      create: false,
      update: true,
      delete: false,
      viewOnly: false,
    },
  },
  AutomationRule: {
    create: "admin/automation-rules/",
    read: "admin/automation-rules/",
    update: "admin/automation-rules/",
    delete: "admin/automation-rules/",
    fetchAll: "admin/automation-rules",
    operations: operations,
  },
  EmailTemplate: {
    create: "admin/email-template/",
    read: "admin/email-template/",
    update: "admin/email-template/",
    delete: "admin/email-template/",
    fetchAll: "admin/email-template/",
    operations: operations,
  },

  WhatsappTemplate: {
    create: "admin/whatsapp-template/",
    read: "admin/whatsapp-template/",
    update: "admin/whatsapp-template/",
    delete: "admin/whatsapp-template/",
    fetchAll: "admin/whatsapp-template/",
    operations: operations,
  },
  AutomationLog: {
    create: "",
    read: "admin/automation-logs/",
    update: "",
    delete: "",
    fetchAll: "admin/automation-logs",
    operations: operations,
  },
  EventType: {
    create: "",
    read: "admin/event-types/",
    update: "admin/event-types/",
    delete: "",
    fetchAll: "admin/event-types",
    operations: operations,
  },
  EventLog: {
    create: "",
    read: "admin/event-logs/",
    update: "",
    delete: "",
    fetchAll: "admin/event-logs",
    operations: {
      view: true,
      edit: false,
      delete: false,
      status: false,
    },
  },
  Followup: {
    create: "",
    read: "",
    update: "",
    delete: "",
    fetchAll: "admin/followup/list",
    dashboard: "admin/followup/dashboard",
    analytics: "admin/followup/analytics",
    analyticsTemplates: "admin/followup/analytics/templates",
    cancel: "admin/followup/cancel",
    rules: "admin/followup/rules",
    rulesSteps: "admin/followup/rules/steps",
    rulesItem: "admin/followup/rules/item",
    management: "admin/followup/management",
    settings: "admin/followup/settings",
    deliveryHistory: "admin/followup",
    operations: {
      read: true,
      create: false,
      update: false,
      delete: false,
      viewOnly: true,
    },
  },
  TherapyNotes: {
    create: "admin/therapy-notes/",
    read: "admin/therapy-notes/",
    update: "admin/therapy-notes/",
    delete: "admin/therapy-notes/",
    fetchAll: "admin/therapy-notes",
    operations: operations,
  },
  FeeSetting: {
    create: "admin/fee-settings",
    read: "admin/fee-settings/",
    update: "admin/fee-settings/",
    delete: "admin/fee-settings/",
    fetchAll: "admin/fee-settings",
    toggleStatus: "admin/fee-settings/",
    operations: operations,
  },
};

export const DashboardEndpoint = {
  fetchSale: "admin/transactions/total-sales-duration", // to fetch all duration
  fetchGraphSale: "admin/dashboard/overview-revenue", // to fetch all graph
  fetchGraphSessions: "admin/dashboard/overview-sessions", // to fetch all graph
  fetchSaleByMonthYear: "admin/dashboard/line-chart", // to fetch all line charts
};

export const dashboardTitle: any = {
  Today: {
    title: "Today's Sales",
    comparison: "Yesterday: ₹",
    comparison2: "Change (in ₹): ",
  },
  Week: {
    title: "Weekly Sales",
    comparison2: "Change (in ₹): ",
    comparison: "Previous: ₹",
  },
  Month: {
    title: "Monthly Sales",
    comparison2: "Change (in ₹): ",
    comparison: "Previous: ₹",
  },
  Year: {
    title: "Yearly Sales",
    comparison2: "Change (in ₹): ",
    comparison: "Previous: ₹",
  },
  AllTime: {
    title: "All Time Sales",
    comparison: "Total sales: ₹",
  },
};

export const dashboardTitleUSD: any = {
  Today: {
    title: "Today's Sales",
    comparison: "Yesterday: $",
    comparison2: "Change (in $): ",
  },
  Week: {
    title: "Weekly Sales",
    comparison2: "Change (in $): ",
    comparison: "Previous: $",
  },
  Month: {
    title: "Monthly Sales",
    comparison2: "Change (in $): ",
    comparison: "Previous: $",
  },
  Year: {
    title: "Yearly Sales",
    comparison2: "Change (in $): ",
    comparison: "Previous: $",
  },
  AllTime: {
    title: "All Time Sales",
    comparison: "Total sales: $",
  },
};
