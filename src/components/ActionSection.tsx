import React from "react";
import { FormType } from "../types/action";
import ActionSelector from "./ActionSelector";
import EmailAction from "./EmailAction";
import WhatsAppAction from "./WhatsAppAction";
import CouponAction from "./CouponAction";
import AIReportAction from "./AIReportAction";

type Props = {
  form: FormType;
  setForm: React.Dispatch<React.SetStateAction<FormType>>;
  handleChange: React.ChangeEventHandler<
    HTMLInputElement | HTMLSelectElement
  >;
  templates: any[];
  whatsappTemplates: any[];
  coupons: any[];
  errors: any;
};

const ActionSection: React.FC<Props> = ({
  form,
  setForm,
  handleChange,
  templates,
  whatsappTemplates,
  coupons,
  errors,
}) => {
  return (
    <>
      <div className="col-span-2">
        <h2 className="text-lg font-semibold">
          Action Configuration
        </h2>
      </div>

      <ActionSelector form={form} setForm={setForm} />

      {form.actions.email && (
        <EmailAction
          form={form}
          handleChange={handleChange}
          templates={templates}
          errors={errors}
        />
      )}

      {form.actions.whatsapp && (
        <WhatsAppAction
          form={form}
          handleChange={handleChange}
          whatsappTemplates={whatsappTemplates}
          errors={errors}
        />
      )}

      {form.actions.coupon && (
        <CouponAction
          form={form}
          handleChange={handleChange}
          coupons={coupons}

        />)}

      {form.actions.aiReport && (
        <AIReportAction
          form={form}
          handleChange={handleChange}
        />
      )}

    </>
  );
};

export default ActionSection;