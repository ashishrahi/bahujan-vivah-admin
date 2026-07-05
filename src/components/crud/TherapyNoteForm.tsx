"use client";

import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import { FormEvent, ChangeEvent, useState } from "react";
import { handleApiError } from "@/utilities/errorHandler";
import { handleApiSuccess } from "@/utilities/successHandler";
import NoteDetailsSection from "../TherapyNote/NoteDetailsSection";
import SessionInfoSection from "../TherapyNote/SessionInfoSection";
import DocumentUpload from "../TherapyNote/DocumentUpload";
import ActionButtons from "../TherapyNote/ActionButtons";
import BasicInfoSection from "../TherapyNote/BasicInfoSection";
import { validateTherapyNote } from "@/validations/validateTherapyNote";

interface TherapyNoteFormState {
    _id: string;
    noteText: string;
    therapyDateTime: string;
    tags: string[];  
    user_id: string;
    therapist_id: string;
  }

const TherapyNoteForm = (props: any) => {
  const data = props.data;

  const [form, setForm] = useState<TherapyNoteFormState>({
    _id: data?._id ?? "",
    noteText: data?.noteText ?? "",
    therapyDateTime: data?.therapyDateTime
      ? new Date(data.therapyDateTime).toISOString().slice(0, 16)
      : "",
    tags: data?.tags ?? [],
    user_id: data?.user_id ?? "",
    therapist_id: data?.therapist_id ?? "",
  });

  const [errors, setErrors] = useState<any>({});
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [existingDocument] = useState<string | null>(data?.documentUrl || null);
  const [loading, setLoading] = useState(false);

  const [tagInput, setTagInput] = useState(form.tags.join(", "));

  const clearFieldError = (field: string) => {
    setErrors((prev: any) => {
      if (!(field in prev)) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleChange = (e: ChangeEvent<any>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    clearFieldError(name);
  };

  const handleTagsChange = (value: string) => {
    setTagInput(value);

    const tagsArray = value.split(",").map(t => t.trim()).filter(Boolean);

    setForm((prev) => ({ ...prev, tags: tagsArray }));
    clearFieldError("tags");
  };



  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const validationErrors = validateTherapyNote(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const order = [
        "user_id",
        "therapist_id",
        "noteText",
        "therapyDateTime",
        "tags",
      ];
      const firstKey = order.find((k) => validationErrors[k]);
      if (firstKey && typeof document !== "undefined") {
        requestAnimationFrame(() => {
          document
            .querySelector(`[data-therapy-note-field="${firstKey}"]`)
            ?.scrollIntoView({ behavior: "smooth", block: "center" });
        });
      }
      return;
    }

    try {
      setLoading(true);

      const endpoint = endpoints[props.formType];
      const url = form._id ? endpoint.update : endpoint.create;

      const formData = new FormData();

      formData.append("noteText", form.noteText);
      formData.append("therapyDateTime", form.therapyDateTime);
      formData.append("user_id", form.user_id);
      formData.append("therapist_id", form.therapist_id);

      form.tags.forEach((tag: string) => formData.append("tags[]", tag));

      if (documentFile) {
        formData.append("document", documentFile);
      }

      const resp: any = form._id
        ? await Put(`${url}${form._id}`, formData)
        : await Post(url, formData);

      if (resp.success) {
        setErrors({});
        const refreshed: any = await Fetch(endpoint.fetchAll);
        props.setFilteredData(refreshed?.data?.result || []);
        props.setPaginate(refreshed?.data?.pagination);
        handleApiSuccess(resp);
        props.onClose?.();
      } else {
        toast.error("Something went wrong");
      }

    } catch (error: any) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-6">

      <BasicInfoSection
        form={form}
        setForm={setForm}
        errors={errors}
        clearFieldError={clearFieldError}
      />

      <NoteDetailsSection
        form={form}
        handleChange={handleChange}
        tagInput={tagInput}
        handleTagsChange={handleTagsChange}
        setForm={setForm}
        errors={errors}
        clearFieldError={clearFieldError}
      />

      <SessionInfoSection form={form} handleChange={handleChange} errors={errors} />

      <div className="border p-5 rounded-xl shadow-sm bg-white">
        <h3 className="font-semibold text-lg mb-4">Documents</h3>

        <DocumentUpload
          documentFile={documentFile}
          existingDocument={existingDocument}
          onFileChange={(file) => setDocumentFile(file)}
          errors={errors}
        />
      </div>

      <ActionButtons
        loading={loading}
        form={form}
        onClose={props.onClose}
      />

    </form>
  );
};

export default TherapyNoteForm;