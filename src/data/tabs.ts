import { RiSeoFill } from "react-icons/ri";
import { FaEnvelope, FaQuestion, FaWhatsapp } from "react-icons/fa";
import { TbPackages } from "react-icons/tb";
import { FaAlipay } from "react-icons/fa6";
import { MdDashboard, MdTimer } from "react-icons/md";
import { RiAdminFill } from "react-icons/ri";
import { GiArchiveRegister, GiClockwork, GiOrganigram } from "react-icons/gi";
import { MdRateReview } from "react-icons/md";
import { MdLocalOffer } from "react-icons/md";
import { BiRegistered, BiSolidOffer } from "react-icons/bi";
import { FaInfoCircle } from "react-icons/fa";
import { PiPackageFill } from "react-icons/pi";
import { GrTransaction } from "react-icons/gr";
import { RiCoupon2Fill } from "react-icons/ri";
import { FaBlog, FaUser } from "react-icons/fa";
import { MdFolderSpecial } from "react-icons/md";
import { IoMdChatbubbles } from "react-icons/io";
import { BiSolidCategory } from "react-icons/bi";
import { FaQuestionCircle } from "react-icons/fa";
import { TbPhysotherapist } from "react-icons/tb";
import { TbCreditCardRefund } from "react-icons/tb";
import { MdOutlineCorporateFare } from "react-icons/md";
import { IoCloudyOutline } from "react-icons/io5";
import { MdCurrencyExchange, MdSettings } from "react-icons/md";

// Define tabs
export const tabs = [
  {
    id: 1,
    icon: MdDashboard,
    label: "Dashboard",
    href: "/dashboard",
    pageTitle: "Overview",
    permission: "Dashboard", // Add a permission attribute
  },
  {
    id: 1212,
    icon: MdOutlineCorporateFare,
    label: "Corporate",
    href: "",
    pageTitle: "Corporate Overview",
    permission: "Corporate", // Add a permission attribute
    tabs: [
      // {
      //   id: 4,
      //   icon: MdOutlineCorporateFare,
      //   label: "Dashboard",
      //   href: "/corporate/dashboard",
      //   pageTitle: "Corporate Overview",
      //   permission: "Corporate", // Add a permission attribute
      // },
      {
        id: 1,
        icon: RiAdminFill,
        label: "Manage Admin",
        href: "/corporate/dashboard/admin",
        pageTitle: "Listed Company Admin",
        permission: "Corporate", // Add a permission attribute
      },
      {
        id: 2,
        icon: FaUser,
        label: "Manage Users",
        href: "/corporate/dashboard/users",
        pageTitle: "Listed Company Users",
        permission: "Corporate", // Add a permission attribute
      },
      {
        id: 3,
        icon: GiOrganigram,
        label: "Manage Company",
        href: "/corporate/dashboard/companies",
        pageTitle: "Listed Company",
        permission: "Corporate", // Add a permission attribute
      },
      {
        id: 5,
        icon: PiPackageFill,
        label: "Manage Packages",
        href: "/corporate/dashboard/packages",
        pageTitle: "Listed Company's Packages",
        permission: "Corporate", // Add a permission attribute
      },
      {
        id: 6,
        icon: FaInfoCircle,
        label: "Manage Enquiry",
        href: "/dashboard/enquiry",
        pageTitle: "Manage Enquiries",
        permission: "Corporate",
      },
    ],
  },
  {
    id: 2,
    icon: GrTransaction,
    label: "Transactions",
    href: "/dashboard/transactions",
    pageTitle: "Transactions",
    permission: "Transactions", // Example permission
  },
  {
    id: 212,
    icon: TbCreditCardRefund,
    label: "Manage Refunds",
    href: "/dashboard/refunds",
    pageTitle: "Refunds",
    permission: "Refunds", // Example permission
  },
  {
    id: 3,
    icon: RiAdminFill,
    label: "Manage Admin",
    href: "/dashboard/admin",
    pageTitle: "All Admins",
    permission: "Admin",
  },
  {
    id: 40,
    icon: FaUser,
    label: "Manage Users",
    href: "/dashboard/users",
    pageTitle: "All Users",
    permission: "Users",
  },
  {
    id: 4,
    icon: TbPhysotherapist,
    label: "Manage Therapists",
    href: "/dashboard/therapists",
    pageTitle: "Therapists",
    permission: "Therapist",
  },
  {
    id: 41,
    icon: MdFolderSpecial,
    label: "Manage Therapy Notes",
    href: "/dashboard/therapy-notes",
    pageTitle: "Therapy Notes",
    permission: "TherapyNotes",
  },
  {
    id: 48,
    icon: BiSolidOffer,
    label: "Coupons/Offers",
    href: "",
    pageTitle: "Coupons",
    permission: "Coupons",
    tabs: [
      {
        id: 1,
        icon: RiCoupon2Fill,
        label: "Manage Coupons",
        href: "/dashboard/coupons",
        pageTitle: "Coupons",
        permission: "Coupons",
      },
      {
        id: 1,
        icon: MdLocalOffer,
        label: "Manage Offers notifications",
        href: "/dashboard/offers",
        pageTitle: "Offers",
        permission: "Coupons",
      },
    ],
  },
  {
    id: 411,
    icon: FaAlipay,
    label: "Manage Monetisation",
    href: "/dashboard/monetisation",
    pageTitle: "Monetisation",
    permission: "Monetisation",
  },
  {
    id: 482,
    icon: IoMdChatbubbles,
    label: "Manage Chats",
    href: "/dashboard/chats",
    pageTitle: "Conversations",
    permission: "Chat",
  },
  {
    id: 20,
    icon: MdFolderSpecial,
    label: "Manage Specializations",
    href: "/dashboard/specializations",
    pageTitle: "Therapists Specializations",
    permission: "Specialist",
  },
  {
    id: 21,
    icon: MdRateReview,
    label: "Manage Reviews",
    href: "/dashboard/reviews",
    pageTitle: "Customer Reviews",
    permission: "Reviews",
  },
  {
    id: 22,
    icon: TbPackages,
    label: "Manage Packages",
    href: "/dashboard/package",
    pageTitle: "Therapists Packages",
    permission: "Packages",
  },
  {
    id: 5,
    icon: FaBlog,
    label: "Manage Blogs",
    href: "/dashboard/blogs",
    pageTitle: "Blogs",
    permission: "Blogs",
  },
  {
    id: 50,
    icon: BiSolidCategory,
    label: "Blogs Category",
    href: "/dashboard/blog-category",
    pageTitle: "Manage Blog Category",
    permission: "Blogs Category",
  },
  {
    id: 6,
    icon: FaQuestionCircle,
    label: "Manage Contact Us",
    href: "/dashboard/contacts",
    pageTitle: "Contact Us",
    permission: "ContactUs",
  },
  {
    id: 7,
    icon: RiSeoFill,
    label: "Manage SEO (slug)",
    href: "/dashboard/seo",
    pageTitle: "Search Engine Optimization (SEO)",
    permission: "SEO",
  },
  {
    id: 8,
    icon: FaQuestion,
    label: "Manage FAQs",
    href: "/dashboard/faqs",
    pageTitle: "Frequently Asked Questions (FAQs)",
    permission: "FAQs",
  },
  {
    id: 81,
    icon: FaQuestionCircle,
    label: "FAQ Queries",
    href: "/dashboard/faq-queries",
    pageTitle: "FAQ Question Submissions",
    permission: "FaqQuery",
  },
  {
    id: 148,
    icon: BiSolidOffer,
    label: "Manage UpSell",
    href: "/dashboard/upsellplan",
    pageTitle: "UpSell",
    permission: "UpSellForm",
  },
  {
    id: 149,
    icon: MdCurrencyExchange,
    label: "Fee Settings",
    href: "/dashboard/fee-settings",
    pageTitle: "Fee Settings",
    permission: "FeeSetting",
  },
  {
    id: 1002,
    icon: MdSettings,
    label: "Settings",
    href: "/dashboard/settings/general",
    pageTitle: "Settings",
    permission: "ManageSettings",
  },
  {
    id: 999,
    icon: MdTimer, // you can change icon if needed
    label: "Automation Rules",
    href: "",
    pageTitle: "Automation Rules",
    permission: "AutomationRule",
    tabs: [
        {
        id: 502,
        icon: GiClockwork,
        label: "Cron Management",
        href: "/dashboard/cron-config",
        pageTitle: "Cron Management",
        permission: "Cron",
      },
      //   {
      //   id: 503,
      //   icon: IoCloudyOutline,
      //   label: "Event Management",
      //   href: "/dashboard/event-type",
      //   pageTitle: "Event Types",
      //   permission: "EventType",
      // },
      {
        id: 1000,
        icon: FaAlipay,
        label: "Automation Rules",
        href: "/dashboard/automation-rules",
        pageTitle: "Automation Rules",
        permission: "AutomationRule",
      },
      {
        id: 500,
        icon: FaEnvelope,
        label: "Email Templates",
        href: "/dashboard/email-templates",
        pageTitle: "Email Templates",
        permission: "EmailTemplate",
      },
      {
        id: 501,
        icon: FaWhatsapp,
        label: "WhatsApp Templates",
        href: "/dashboard/whatsapp-templates",
        pageTitle: "Whatsapp Templates",
        permission: "WhatsappTemplate",
      },
      {
        id: 504,
        icon: GiArchiveRegister,
        label: "Automation Log",
        href: "/dashboard/automation-logs",
        pageTitle: "Automation Log",
        permission: "AutomationLog",
      },
      
      {
        id: 508,
        icon: IoMdChatbubbles,
        label: "Followup Rules",
        href: "/dashboard/followup/rules",
        pageTitle: "Followup Rules",
        permission: "AutomationRule",
      },
      {
        id: 510,
        icon: MdSettings,
        label: "Followup Settings",
        href: "/dashboard/followup/settings",
        pageTitle: "Followup Settings",
        permission: "AutomationRule",
      },
      {
        id: 509,
        icon: MdSettings,
        label: "Followup Management",
        href: "/dashboard/followup/management",
        pageTitle: "Followup Management",
        permission: "AutomationRule",
      },
      {
        id: 506,
        icon: IoMdChatbubbles,
        label: "Followup List",
        href: "/dashboard/followup/list",
        pageTitle: "Followup List",
        permission: "AutomationRule",
      },
      {
        id: 507,
        icon: IoMdChatbubbles,
        label: "Followup Analytics",
        href: "/dashboard/followup/analytics",
        pageTitle: "Followup Analytics",
        permission: "AutomationRule",
      },
      {
        id: 505,
        icon: IoMdChatbubbles,
        label: "Followup Dashboard",
        href: "/dashboard/followup",
        pageTitle: "Followup Dashboard",
        permission: "AutomationRule",
      },
   
    
    ],
  },
];

export const getFirstAllowedRoute = (
  permissions?: string[]
): string | null => {
  if (!permissions?.length) return null;

  for (const tab of tabs) {
    if (!permissions.includes(tab.permission)) continue;
    if (tab.href) return tab.href;
    if (tab.tabs?.length) {
      for (const child of tab.tabs) {
        if (permissions.includes(child.permission) && child.href) {
          return child.href;
        }
      }
    }
  }
  return null;
};
