import React from "react";
import { FormType } from "../types/action";

type Props = {
  form: FormType;
  handleChange: React.ChangeEventHandler<
    HTMLInputElement | HTMLSelectElement
  >;
  whatsappTemplates: any[];
  errors: any;
};

const WhatsAppAction: React.FC<Props> = ({
  form,
  handleChange,
  whatsappTemplates,
  errors,
}) => {
  const selectedTemplate = whatsappTemplates.find(
    (t: any) =>
      String(t.templateKey || "").toLowerCase().trim() ===
      String(form.whatsappTemplateKey || "").toLowerCase().trim()
  );

  return (
    <div className="col-span-2 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-gray-800">
            WhatsApp Action
          </h3>
          <p className="text-xs text-gray-500">
            Configure WhatsApp message automation
          </p>
        </div>

        {selectedTemplate && (
          <span className="text-xs bg-[#FFF4E5] text-[#FFA500] px-2 py-1 rounded-md font-medium">
            Template Selected
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* LEFT PANEL */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            WhatsApp Template
          </label>

          <select
            name="whatsappTemplateKey"
            value={form.whatsappTemplateKey || ""}
            onChange={handleChange}
            className={`w-full border rounded-lg px-3 py-2 text-sm transition
              ${errors?.whatsappTemplateKey
                ? "border-red-500 ring-2 ring-red-200"
                : "border-gray-300"
              }
            `}
          >

            <option value="">Select Template</option>
            {whatsappTemplates.map((t: any) => (
              <option key={t._id} value={t.templateKey}>
                {t.templateName}
              </option>
            ))}
          </select>
          {errors?.whatsappTemplateKey && (
            <p className="text-xs text-red-500 mt-1">
              {errors.whatsappTemplateKey}
            </p>
          )}

          <p className="text-xs text-gray-400">
            Choose a template to send WhatsApp messages
          </p>
          {selectedTemplate?.templateId != null &&
            selectedTemplate.templateId !== "" && (
              <p className="text-xs text-gray-400 mt-1">
                WATI ID: {selectedTemplate.templateId}
              </p>
            )}
        </div>

        {/* RIGHT PANEL - PREVIEW */}
        <div className="bg-gray-100 border border-gray-200 rounded-xl p-4 min-h-[220px] flex flex-col justify-between">

          <p className="text-sm font-semibold text-gray-700 mb-3">
            Preview
          </p>

          {selectedTemplate ? (
            <div className="flex flex-col gap-2">

              {/* Chat Bubble */}
              <div className="flex justify-end">
                <div className="bg-white px-3 py-2 rounded-lg shadow text-sm text-gray-800 max-w-[80%] border">

                  {/* ✅ FIXED MESSAGE */}
                  <p className="leading-relaxed">
                    {selectedTemplate.broadcastName ||
                      selectedTemplate.templateName ||
                      "No message available"}
                  </p>

                  <div className="text-[10px] text-gray-500 mt-1 text-right">
                    12:01 PM
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-sm text-gray-400">
              Select a template to preview
            </div>
          )}

          {/* Footer */}
          {selectedTemplate && (
            <div className="text-[11px] text-gray-500 mt-3">
              This simulates WhatsApp message preview.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WhatsAppAction;