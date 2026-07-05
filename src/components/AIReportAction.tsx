import React from "react";
import { FormType } from "../types/action";

type Props = {
  form: FormType;
  handleChange: React.ChangeEventHandler<
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  >;
};

const AIReportAction: React.FC<Props> = ({
  form,
  handleChange,
}) => {
  return (
    <div className="col-span-2 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-gray-800">
            AI Report Configuration
          </h3>
          <p className="text-xs text-gray-500">
            Generate automated AI-based reports for users
          </p>
        </div>

        <span className="text-xs bg-purple-50 text-purple-600 px-2 py-1 rounded-md font-medium">
          AI Enabled
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* LEFT PANEL */}
        <div className="space-y-4">

          {/* Prompt */}
          <div>
            <label className="text-sm font-medium text-gray-700">
              AI Prompt
            </label>

            <textarea
              name="aiPrompt"
              value={(form as any).aiPrompt || ""}
              onChange={handleChange}
              placeholder="Example: Generate a summary of user's activity and suggest improvements..."
              rows={4}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />

            <p className="text-xs text-gray-400 mt-1">
              Define what AI should generate
            </p>
          </div>

          {/* Tone */}
          <div>
            <label className="text-sm font-medium text-gray-700">
              Tone
            </label>

            <select
              name="aiTone"
              value={(form as any).aiTone || ""}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Select Tone</option>
              <option value="professional">Professional</option>
              <option value="friendly">Friendly</option>
              <option value="motivational">Motivational</option>
            </select>
          </div>

          {/* Output Type */}
          <div>
            <label className="text-sm font-medium text-gray-700">
              Output Type
            </label>

            <select
              name="aiOutputType"
              value={(form as any).aiOutputType || ""}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="">Select Output</option>
              <option value="text">Text</option>
              <option value="summary">Summary</option>
              <option value="detailed">Detailed Report</option>
            </select>
          </div>

        </div>

        {/* RIGHT PANEL - PREVIEW */}
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 min-h-[180px] flex flex-col justify-between">
          
          <p className="text-sm font-semibold text-gray-700 mb-3">
            Preview
          </p>

          <div className="text-sm text-gray-700 space-y-2">

            <p>
              <span className="text-xs text-gray-400 uppercase">
                Prompt
              </span>
              <br />
              {(form as any).aiPrompt || "No prompt defined"}
            </p>

            <p>
              <span className="text-xs text-gray-400 uppercase">
                Tone
              </span>
              <br />
              {(form as any).aiTone || "-"}
            </p>

            <p>
              <span className="text-xs text-gray-400 uppercase">
                Output
              </span>
              <br />
              {(form as any).aiOutputType || "-"}
            </p>

          </div>

          <div className="text-[11px] text-gray-400 mt-3 border-t pt-2">
            AI-generated content preview (simulation)
          </div>
        </div>

      </div>
    </div>
  );
};

export default AIReportAction;