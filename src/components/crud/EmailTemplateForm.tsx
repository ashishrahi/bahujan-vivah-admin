"use client";

import dynamic from "next/dynamic";
import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import ToggleButton from "../common/ToggleButton";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import { FormEvent, ChangeEvent, useState } from "react";
import { validateEmailTemplate } from "@/validators/emailValidator";
import { handleApiError } from "@/utilities/errorHandler";
import { handleApiSuccess } from "@/utilities/successHandler";

const RichTextEditor = dynamic(() => import("../common/RichTextEditor"), {
  ssr: false,
});

/* ✅ TAG LIST */
const TAGS = [
  { label: "First Name", value: "{{firstName}}" },
  { label: "Last Name", value: "{{lastName}}" },
  { label: "Full Name", value: "{{fullName}}" },
  { label: "Email", value: "{{email}}" },
  { label: "City", value: "{{city}}" },
  { label: "State", value: "{{state}}" },
  { label: "Country", value: "{{country}}" },
];

interface EmailTemplateFormProps {
  onClose?: any;
  formType: any;
  data?: EmailTemplateState;
  setPaginate?: any;
  setFilteredData?: any;
}

interface EmailTemplateState {
  _id: string;
  name: string;
  subject: string;
  isActive: boolean;
  description: string;
  htmlBody: string;
}

const EmailTemplateForm: React.FC<EmailTemplateFormProps> = (props) => {
  const data = props.data;

  const [form, setForm] = useState<EmailTemplateState>({
    _id: data?._id ?? "",
    name: data?.name ?? "",
    subject: data?.subject ?? "",
    isActive: data?.isActive ?? true,
    description: data?.htmlBody ?? "",
    htmlBody: data?.htmlBody ?? "",
  });

  const [errors, setErrors] = useState<any>({});

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  /* ✅ TAG INSERT FUNCTION */
  const handleInsertTag = (tag: string) => {
    setForm((prev) => ({
      ...prev,
      htmlBody: (prev.htmlBody || "") + " " + tag,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const validationErrors = validateEmailTemplate(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      const currentEndpoint = endpoints[props.formType];
      const url = form?._id
        ? currentEndpoint.update
        : currentEndpoint.create;

      const payload = {
        name: form.name,
        subject: form.subject,
        htmlBody: form.htmlBody,
        isActive: form.isActive,
      };

      const resp: any = form?._id
        ? await Put(`${url}${form?._id}`, payload, 5000)
        : await Post(url, payload, 5000);

      if (resp.success) {
        const response: any = await Fetch(currentEndpoint.fetchAll);

        if (response?.success) {
          props.setFilteredData(response?.data?.result);
          props.setPaginate(response?.data?.pagination);
          handleApiSuccess(resp);
          props.onClose?.();
        } else {
          window.location.reload();
        }
      } else {
        toast.error(
          resp?.message ||
            "Could not save email template. Please try again."
        );
      }
    } catch (error: any) {
    
      handleApiError(error);
    }
    finally {
      props.onClose();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">

        {/* NAME */}
        <div className="flex flex-col col-span-1">
          <label className="mb-1 sm:mb-2 font-semibold text-gray-700 text-sm sm:text-base">
            Template Name
          </label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            className="p-2 sm:p-2.5 border border-gray-300 rounded-lg outline-none text-sm sm:text-base"
          />
          {errors.name && (
            <p className="text-red-500 text-xs mt-1">{errors.name}</p>
          )}
        </div>

        {/* SUBJECT */}
        <div className="flex flex-col col-span-1">
          <label className="mb-1 sm:mb-2 font-semibold text-gray-700 text-sm sm:text-base">
            Email Subject
          </label>
          <input
            type="text"
            name="subject"
            value={form.subject}
            onChange={handleChange}
            className="p-2 sm:p-2.5 border border-gray-300 rounded-lg outline-none text-sm sm:text-base"
          />
          {errors.subject && (
            <p className="text-red-500 text-xs mt-1">{errors.subject}</p>
          )}
        </div>

        {/* STATUS */}
        <div className="flex flex-col col-span-1">
          <label className="mb-1 sm:mb-2 font-semibold text-gray-700 text-sm sm:text-base">
            Do you want to activate this template?
          </label>
          <div className="mt-1">
            <ToggleButton setState={setForm} data={form.isActive} />
          </div>
        </div>

        {/* CONTENT */}
        <div className="flex flex-col col-span-1 sm:col-span-2 lg:col-span-3">
          <label className="mb-1 sm:mb-2 font-semibold text-gray-700 text-sm sm:text-base">
            Email Content
          </label>

          {/* ✅ TAG BUTTONS */}
          <div className="flex flex-wrap gap-2 mb-2">
            {TAGS.map((tag) => (
              <button
                key={tag.value}
                type="button"
                onClick={() => handleInsertTag(tag.value)}
                className="px-2 py-1 bg-gray-200 rounded text-xs"
              >
                {tag.label}
              </button>
            ))}
          </div>

          <div className="w-full overflow-x-auto rounded-lg border">
            <RichTextEditor
              setState={setForm}
              data={form.htmlBody}
              contentKey="htmlBody"
            />
          </div>

          {errors.htmlBody && (
            <p className="text-red-500 text-xs mt-1">
              {errors.htmlBody}
            </p>
          )}
        </div>

      </div>

      {/* BUTTONS */}
      <div className="flex flex-col sm:flex-row justify-start mt-4 gap-2 sm:gap-3">

        <button
          type="submit"
          className="w-full sm:w-auto py-2 bg-primary hover:bg-primary/70 text-white rounded-md text-sm sm:text-lg px-4"
        >
          {form._id ? "Update" : "Save"}
          <sup>+</sup>
        </button>

        <button
          type="button"
          onClick={props.onClose}
          className="w-full sm:w-auto py-2 bg-red-600 text-white rounded-md text-sm sm:text-lg px-4"
        >
          Cancel
        </button>

      </div>

    </form>
  );
};

export default EmailTemplateForm;