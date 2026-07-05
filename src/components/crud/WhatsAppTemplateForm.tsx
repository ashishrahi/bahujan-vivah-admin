"use client";

import { useState, useEffect, FormEvent } from "react";
import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import ToggleButton from "../common/ToggleButton";
import InfoTooltip from "../common/InfoTooltip";
import { validateWhatsappTemplate } from "@/validators/validateWhatsappTemplate";
import { handleApiError } from "@/utilities/errorHandler";
import { handleApiSuccess } from "@/utilities/successHandler";

interface Props {
  data?: any;
  formType: string;
  setFilteredData: (data: any) => void;
  onClose: () => void;
}

const WhatsappTemplateForm: React.FC<Props> = ({
  data,
  formType,
  setFilteredData,
  onClose,
}) => {

  const [form, setForm] = useState({
    _id: data?._id ?? "",
    templateName: data?.templateName ?? "",
    templateId: data?.templateId ?? "",
    broadcastName: data?.broadcastName ?? "",
    endpoint: data?.endpoint ?? "",
    category: data?.category ?? "",
    isActive: data?.isActive ?? true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  /* ✅ FIX: EDIT MODE SYNC (NO LOGIC CHANGE) */
  useEffect(() => {
    if (!data) return;

    setForm({
      _id: data?._id ?? "",
      templateName: data?.templateName ?? "",
      templateId: data?.templateId ?? "",
      broadcastName: data?.broadcastName ?? "",
      endpoint: data?.endpoint ?? "",
      category: data?.category ?? "",
      isActive: data?.isActive ?? true,
    });
  }, [data]);

  /* ---------------- INPUT CHANGE ---------------- */

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  /* ---------------- SUBMIT ---------------- */

  const handleSubmit = async (e: FormEvent) => {

    e.preventDefault();

    const validationErrors = validateWhatsappTemplate(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {

      const endpointApi = endpoints[formType];

      const payload = {
        templateName: form.templateName.trim(),
        templateId: form.templateId.trim(),
        broadcastName: form.broadcastName.trim(),
        endpoint: form.endpoint.trim(),
        category: form.category,
        isActive: form.isActive,
      };

      let resp: any;

      if (form._id) {
        resp = await Put(`${endpointApi.update}${form._id}`, payload);
      } else {
        resp = await Post(endpointApi.create, payload);
      }

      if (resp?.success) {

        const refreshed: any = await Fetch(
          endpoints.WhatsappTemplate.fetchAll
        );

        setFilteredData(
          refreshed?.data?.result || refreshed?.data || []
        );

        handleApiSuccess(resp);

        onClose();

      } else {
        toast.error("Unable to save template.");
      }

    } catch (error) {

      handleApiError(error);

    } finally {
      setLoading(false);
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* ---------------- BASIC INFORMATION ---------------- */}
        <div className="col-span-2">
          <h2 className="text-lg font-semibold">
            Basic Information
          </h2>
        </div>

        {/* TEMPLATE NAME */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <label className="font-medium">
              Message Name
            </label>
            <InfoTooltip text="Friendly name for admins. Example: Session Reminder Message" />
          </div>

          <input
            value={form.templateName}
            onChange={(e) =>
              handleChange("templateName", e.target.value)
            }
            placeholder="Example: Session Reminder"
            className="p-2 border rounded-lg w-full"
          />

          {errors.templateName && (
            <p className="text-red-500 text-sm mt-1">
              {errors.templateName}
            </p>
          )}
        </div>

       

        {/* TEMPLATE ID */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <label className="font-medium">
              WhatsApp Template ID
            </label>
          </div>

          <input
            value={form.templateId}
            onChange={(e) =>
              handleChange("templateId", e.target.value)
            }
            placeholder="Example: session_reminder_for_user_v2"
            className="p-2 border rounded-lg w-full"
          />

          {errors.templateId && (
            <p className="text-red-500 text-sm mt-1">
              {errors.templateId}
            </p>
          )}
        </div>

        {/* ---------------- MESSAGE CONFIGURATION ---------------- */}
        <div className="col-span-2 mt-4">
          <h2 className="text-lg font-semibold">
            Message Configuration
          </h2>
        </div>

        {/* BROADCAST NAME */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <label className="font-medium">
              Broadcast ID
            </label>
            <InfoTooltip text="Copy from WATI broadcast name" />
          </div>

          <input
            value={form.broadcastName}
            onChange={(e) =>
              handleChange("broadcastName", e.target.value)
            }
            placeholder="Example: session_reminder_231020241607"
            className="p-2 border rounded-lg w-full"
          />

          {errors.broadcastName && (
            <p className="text-red-500 text-sm mt-1">
              {errors.broadcastName}
            </p>
          )}
        </div>

        {/* ENDPOINT */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <label className="font-medium">
              Endpoint URL
            </label>
          </div>

          <input
            value={form.endpoint}
            onChange={(e) =>
              handleChange("endpoint", e.target.value)
            }
            placeholder="https://live-mt-server.wati.io/..."
            className="p-2 border rounded-lg w-full"
          />

          {errors.endpoint && (
            <p className="text-red-500 text-sm mt-1">
              {errors.endpoint}
            </p>
          )}
        </div>

        {/* CATEGORY */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <label className="font-medium">
              Category
            </label>
          </div>

          <select
            value={form.category}
            onChange={(e) =>
              handleChange("category", e.target.value)
            }
            className="p-2 border rounded-lg w-full"
          >
            <option value="">Select Category</option>
            <option value="USER">USER</option>
            <option value="THERAPIST">THERAPIST</option>
            <option value="PAYMENT">PAYMENT</option>
            <option value="REMINDER">REMINDER</option>
          </select>

          {errors.category && (
            <p className="text-red-500 text-sm mt-1">
              {errors.category}
            </p>
          )}
        </div>

      </div>

      {/* STATUS */}
      <div className="col-span-2 mt-4">
        <h2 className="text-lg font-semibold mb-2">
          Status
        </h2>

        <div className="flex items-center gap-4 pt-2 border-t">
          <label className="font-medium">
            Enable this template
          </label>

          <ToggleButton
            data={form.isActive}
            setState={() =>
              setForm((prev) => ({
                ...prev,
                isActive: !prev.isActive,
              }))
            }
          />
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div className="flex justify-end gap-3">

        <button
          type="submit"
          disabled={loading}
          className="bg-primary text-white px-5 py-2 rounded-lg flex items-center gap-2 disabled:opacity-60"
        >
          {loading ? "Saving..." : form._id ? "Update" : "Save"}
        </button>

        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="bg-red-600 text-white px-5 py-2 rounded-lg"
        >
          Cancel
        </button>

      </div>

    </form>
  );
};

export default WhatsappTemplateForm;