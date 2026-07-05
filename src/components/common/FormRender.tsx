import FaqsForm from "../crud/Faqs";
import BlogForm from "../crud/Blogs";
import Calender from "../crud/Calender";
import Conversation from "../crud/Chats";
import UserForm from "../crud/Adminform";
import MetaDataForm from "../crud/MetaData";
import ReviewForm from "../crud/ReviewForm";
import OfferForm from "../crud/ManageOffer";
import RefundForm from "../crud/RefundForm";
import UserDataForm from "../crud/UserForm";
import ContactUsForm from "../crud/ContactUs";
import FaqQueryForm from "../crud/FaqQueryForm";
import CouponForm from "../crud/ManageCoupon";
import PackageForm from "../crud/PackageForm";
import CompanyForm from "../crud/CompanyForm";
import TherapistForm from "../crud/TherapistForm";
import UserByRevenue from "../crud/UserByRevenue";
import UserManualBooking from "../crud/ManualBooking";
import MonetisationForm from "../crud/MonetisationForm";
import BlogCategoryForm from "../crud/BlogCategoryform";
import CompanyAdminForm from "../crud/CompanyAdminForm";
import ConfirmationModal from "../crud/ConfirmationModal";
import SpecializationForm from "../crud/SpecializationForm";
import TherapistByRevenue from "../crud/TherapistByRevenue";
import CorporatePackageForm from "../crud/CorporatePackageForm";
import ManualPackagesBooking from "../crud/ManualPackagesBooking";
import EnquiryDetails from "../crud/ManageEnquiry";
import UpSellForm from "../crud/UpsellPlan";
import AutomationRuleForm from "../crud/AutomationRuleForm"
import EmailTemplateForm from "../crud/EmailTemplateForm";
import CronForm from "../crud/CronForm"
import FollowupManagementForm from "../crud/FollowupManagementForm";
import WhatsappTemplateForm from "../crud/WhatsAppTemplateForm";
import TherapyNoteForm from "../crud/TherapyNoteForm";
import FeeSettingForm from "../crud/FeeSettingForm";

interface FormRendererProps {
  data: any;
  onClose?: any;
  formType: string;
  setPaginate?: any;
  setFilteredData?: any;
}

const FormRenderer: React.FC<FormRendererProps> = (props: any) => {
  switch (props.formType) {
    case "Coupon":
      return <CouponForm {...props} />;
    case "Enquiry":
      return <EnquiryDetails {...props} />;
    case "Offer":
      return <OfferForm {...props} />;
    case "Company":
      return <CompanyForm {...props} />;
    case "Corporate_User":
      return <CompanyAdminForm {...props} />;
    case "Corporate_Package":
      return <CorporatePackageForm {...props} />;
    case "Corporate_Admin":
      return <CompanyAdminForm {...props} />;
    case "Delete":
      return <ConfirmationModal {...props} />;
    case "Conversation":
      return <Conversation {...props} />;
    case "Monetisation":
      return <MonetisationForm {...props} />;
    case "Refunds":
      return <RefundForm {...props} />;
    case "BlogCategory":
      return <BlogCategoryForm {...props} />;
    case "Blog":
      return <BlogForm {...props} />;
    case "TherapistByRevenue":
      return <TherapistByRevenue {...props} />;
    case "UserByRevenue":
      return <UserByRevenue {...props} />;
    case "UserManualBooking":
      return <UserManualBooking {...props} />;
    case "UserManualPackageBooking":
      return <ManualPackagesBooking {...props} />;
    case "Calender":
      return <Calender {...props} />;
    case "Therapist":
      return <TherapistForm {...props} />;
    case "Package":
      return <PackageForm {...props} />;
    case "Review":
      return <ReviewForm {...props} />;
    case "Specialization":
      return <SpecializationForm {...props} />;
    case "Admin":
      return <UserForm {...props} />;
    case "User":
      return <UserDataForm {...props} />;
    case "Faq":
      return <FaqsForm {...props} />;
    case "MetaData":
      return <MetaDataForm {...props} />;
    case "Contact":
      return <ContactUsForm {...props} />;
    case "FaqQuery":
      return <FaqQueryForm {...props} />;
     case "UpSellForm":
      return <UpSellForm {...props} />;
      case "AutomationRule":
      return <AutomationRuleForm {...props} />;
      case "EmailTemplate":
      return <EmailTemplateForm {...props} />;
      case "Cron":
      return <CronForm {...props} />;
      case "FollowupManagement":
      return <FollowupManagementForm {...props} />;
       case "WhatsappTemplate":
      return <WhatsappTemplateForm {...props} />;
      case "TherapyNotes":
      return <TherapyNoteForm {...props} />;
    case "FeeSetting":
      return <FeeSettingForm {...props} />;

    default:
      return <div>No Form Exist</div>;
  }
};

export default FormRenderer;
