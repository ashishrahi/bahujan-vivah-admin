import React from "react";
import { FormType } from "../types/action";

type Props = {
  form: FormType;
  handleChange: React.ChangeEventHandler<
    HTMLInputElement | HTMLSelectElement
  >;
  templates: any[];
  errors: any;
};

const EmailAction: React.FC<Props> = ({
  form,
  handleChange,
  templates,
  errors,
}) => {
  const selectedTemplate = templates.find(
    (t: any) => t._id === form.emailTemplateId
  );

  return (
    <div className="col-span-2 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-gray-800">
            Email Action
          </h3>
          <p className="text-xs text-gray-500">
            Configure email communication for this rule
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
            Email Template
          </label>

          <select
            name="emailTemplateId"
            value={form.emailTemplateId || ""}
            onChange={handleChange}
            className={`w-full border rounded-lg px-3 py-2 text-sm transition
              ${errors?.emailTemplateId
                ? "border-red-500 ring-2 ring-red-200"
                : "border-gray-300"
              }
            `}
          >
            <option value="">Select Template</option>
            {templates.map((t: any) => (
              <option key={t._id} value={t._id}>
                {t.name}
              </option>
            ))}
          </select>
          {errors?.emailTemplateId && (
            <p className="text-xs text-red-500 mt-1">
              {errors.emailTemplateId}
            </p>
          )}

          <p className="text-xs text-gray-400">
            Choose a predefined template for email automation
          </p>
        </div>

        {/* RIGHT PANEL - PREVIEW */}
        <div className="bg-gray-100 border border-gray-200 rounded-xl p-4 min-h-[220px] flex flex-col">

          <p className="text-sm font-semibold text-gray-700 mb-3">
            Preview
          </p>

          {selectedTemplate ? (
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">

              {/* Email Header */}
              <div className="border-b px-4 py-3 bg-gray-50">
                <p className="text-sm font-semibold text-gray-900">
                  {selectedTemplate.subject || "(No Subject)"}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  from: yourapp@company.com
                </p>
              </div>

              {/* Email Body */}
              <div
                className="p-4 text-sm text-gray-800 leading-relaxed max-h-[200px] overflow-auto"
                dangerouslySetInnerHTML={{
                  __html:
                    selectedTemplate.htmlBody ||
                    selectedTemplate.body ||
                    "",
                }}
              />

            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-sm text-gray-400">
              Select a template to preview
            </div>
          )}

          {/* Footer */}
          {selectedTemplate && (
            <div className="text-[11px] text-gray-400 mt-3">
              This preview simulates how the email will appear to users.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmailAction;