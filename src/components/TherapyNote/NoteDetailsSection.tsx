"use client";

import dynamic from "next/dynamic";
import InfoTooltip from "../common/InfoTooltip";
import { X } from "lucide-react";

const RichTextEditor = dynamic(() => import("../common/RichTextEditor"), {
  ssr: false,
});

const NoteDetailsSection = ({
  form,
  tagInput,
  handleTagsChange,
  setForm,
  errors,
  clearFieldError,
}: any) => {

  /* ✅ REMOVE TAG */
  const removeTag = (index: number) => {
    const updatedTags = form.tags.filter((_: any, i: number) => i !== index);
    setForm((prev: any) => ({ ...prev, tags: updatedTags }));
    clearFieldError("tags");
  };

  return (
    <div className="border p-6 rounded-2xl shadow-sm bg-white space-y-5">

      {/* HEADER */}
      <div className="flex items-center gap-2">
        <h3 className="font-semibold text-lg">Note Details</h3>
        <InfoTooltip text="Write detailed therapy notes for this session. You can format text, add lists, and structure content clearly." />
      </div>

      {/* ✅ RICH EDITOR */}
      <div
        className="w-full rounded-xl border border-gray-200 overflow-hidden bg-white"
        data-therapy-note-field="noteText"
      >
        
        {/* Top helper bar */}
        <div className="border-b bg-gray-50 px-3 py-2 text-xs text-gray-500">
          Start writing your notes here...
        </div>

        {/* Editor */}
        <div className="min-h-[300px] p-2">
          <RichTextEditor
            setState={(fn: any) => {
              setForm(fn);
              clearFieldError("noteText");
            }}
            data={form.noteText}
            contentKey="noteText"
          />
        </div>
        {errors.noteText && (
          <p className="text-red-500 text-xs px-2 pb-2">{errors.noteText}</p>
        )}
      </div>

      {/* ✅ TAG SECTION */}
      <div className="space-y-2" data-therapy-note-field="tags">

        <div className="flex items-center gap-2">
          <label className="font-medium text-sm text-gray-700">
            Tags (for easy search)
          </label>
          <InfoTooltip text="Add keywords separated by commas (e.g., anxiety, stress, follow-up). These help in quickly finding notes later." />
        </div>

        {/* INPUT */}
        <input
          type="text"
          value={tagInput}        
          onChange={(e) => handleTagsChange(e.target.value)}
          placeholder="e.g. anxiety, stress, follow-up"
          className="p-3 border border-gray-200 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-200"
        />
        {errors.tags ? (
          <p className="text-red-500 text-xs mt-1" role="alert">
            {errors.tags}
          </p>
        ) : null}

        {/* TAG LIST */}
        <div className="flex flex-wrap gap-2 mt-2">
          {form.tags.map((tag: string, i: number) => (
            <div
              key={i}
              className="flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-600 text-xs rounded-full border border-blue-200"
            >
              <span>{tag}</span>

              {/* ❌ REMOVE BUTTON */}
              <button
                type="button"
                onClick={() => removeTag(i)}
                className="hover:text-red-500"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

export default NoteDetailsSection;