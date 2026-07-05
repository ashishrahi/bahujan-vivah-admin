"use client";

import dynamic from "next/dynamic";
import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import ImageUpload from "../common/ImageUpload";
import ToggleButton from "../common/ToggleButton";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import { FormEvent, ChangeEvent, useState, useEffect, useRef } from "react";
import {
  buildBlogLdJsonString,
  resolvePreviewImageUrl,
} from "@/utils/buildBlogLdJson";

const RichTextEditor = dynamic(() => import("../common/RichTextEditor"), {
  ssr: false,
});

interface BlogFormProps {
  onClose?: any;
  formType: any;
  data?: BlogState;
  setFilteredData?: any;
}

interface BlogFaq {
  question: string;
  answer: string;
}

interface BlogState {
  _id: string;
  title: string;
  slug: string;
  isActive: boolean;
  imageUrl?: string;
  categoryId?: string;
  description: string;
  short_description: string;
  metaTitle: string;
  metaDescription: string;
  metaTags: string[];
  tags: string[];
  ldJson: string;
  ldJsonAutoGenerate: boolean;
  blogImageUrl: File | string;
  imageTitle: string;
  imageAlt: string;
  createdAt?: string;
  faqs: BlogFaq[];
}

function initialLdJsonAutoGenerate(data?: BlogState): boolean {
  if (data?.ldJsonAutoGenerate !== undefined) {
    return data.ldJsonAutoGenerate;
  }
  if (!data?._id) return true;
  return !data.ldJson;
}

const BlogForm: React.FC<BlogFormProps> = (props) => {
  const data = props.data;
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState<BlogState>({
    _id: data?._id ?? "",
    title: data?.title ?? "",
    slug: data?.slug ?? "",
    isActive: data?.isActive ?? true,
    categoryId: data?.categoryId ?? "",
    description: data?.description ?? "",
    short_description: data?.short_description ?? "",
    metaTitle: data?.metaTitle ?? "",
    metaDescription: data?.metaDescription ?? "",
    metaTags: Array.isArray(data?.metaTags) ? data.metaTags : [],
    tags: data?.tags ?? [],
    ldJson: data?.ldJson ?? "",
    ldJsonAutoGenerate: initialLdJsonAutoGenerate(data),
    blogImageUrl: data?.imageUrl ? `/api/image?url=${data?.imageUrl}` : "",
    imageTitle: data?.imageTitle ?? "",
    imageAlt: data?.imageAlt ?? "",
    createdAt: data?.createdAt ?? "",
    faqs:
      Array.isArray(data?.faqs) && data.faqs.length
        ? data.faqs.map((faq: BlogFaq) => ({
            question: faq.question ?? "",
            answer: faq.answer ?? "",
          }))
        : [],
  });

  const savedImageUrlRef = useRef(data?.imageUrl ?? "");
  const [metaTagsInput, setMetaTagsInput] = useState(
    Array.isArray(data?.metaTags) ? data.metaTags.join(", ") : ""
  );
  const [tagsInput, setTagsInput] = useState(
    Array.isArray(data?.tags) ? data.tags.join(", ") : ""
  );

  useEffect(() => {
    if (!form.ldJsonAutoGenerate) return;

    const imageUrl = resolvePreviewImageUrl(
      form.blogImageUrl,
      savedImageUrlRef.current
    );
    const createdAt =
      form.createdAt || new Date().toISOString();
    const preview = buildBlogLdJsonString({
      title: form.title,
      metaDescription: form.metaDescription,
      short_description: form.short_description,
      imageUrl,
      createdAt,
      faqs: form.faqs,
    });

    setForm((prev) =>
      prev.ldJson === preview ? prev : { ...prev, ldJson: preview }
    );
  }, [
    form.ldJsonAutoGenerate,
    form.title,
    form.metaDescription,
    form.short_description,
    form.blogImageUrl,
    form.createdAt,
    form.faqs,
  ]);

  useEffect(() => {
    const fetchCategories = async () => {
      const resp: any = await Fetch("admin/blog-category/all");
      if (resp.success) return setCategories(resp?.data?.result);
    };
    fetchCategories();
  }, []);

  const handleChange = (
    e: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const { checked } = e.target as HTMLInputElement;
      setForm((prev) => ({ ...prev, [name]: checked }));
    } else setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleMetaTagsChange = (value: string) => {
    setMetaTagsInput(value);
    const tags = value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
    setForm((prev) => ({ ...prev, metaTags: tags }));
  };

  const removeMetaTag = (index: number) => {
    const tags = form.metaTags.filter((_, i) => i !== index);
    setForm((prev) => ({ ...prev, metaTags: tags }));
    setMetaTagsInput(tags.join(", "));
  };

  const handleTagsChange = (value: string) => {
    setTagsInput(value);
    const tags = value
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
    setForm((prev) => ({ ...prev, tags }));
  };

  const removeTag = (index: number) => {
    const tags = form.tags.filter((_, i) => i !== index);
    setForm((prev) => ({ ...prev, tags }));
    setTagsInput(tags.join(", "));
  };

  const handleLdJsonAutoGenerateChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const { checked } = e.target;
    if (!checked) {
      setForm((prev) => ({
        ...prev,
        ldJsonAutoGenerate: false,
        ldJson: "",
      }));
      return;
    }
    setForm((prev) => ({ ...prev, ldJsonAutoGenerate: true }));
  };

  const handleLdJsonChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setForm((prev) => ({
      ...prev,
      ldJsonAutoGenerate: false,
      ldJson: e.target.value,
    }));
  };

  function appendForm(
    formData: FormData,
    data: Record<string, unknown>,
    parentKey: string | null = null
  ) {
    if (
      data &&
      typeof data === "object" &&
      !Array.isArray(data) &&
      !(data instanceof File)
    ) {
      Object.entries(data).forEach(([key, value]) => {
        const formKey = parentKey ? `${parentKey}[${key}]` : key;
        appendForm(formData, value as Record<string, unknown>, formKey);
      });
    } else if (Array.isArray(data)) {
      data.forEach((item, index) => {
        const formKey = parentKey ? `${parentKey}[${index}]` : `${index}`;
        appendForm(formData, item as Record<string, unknown>, formKey);
      });
    } else if (parentKey) {
      formData.append(parentKey, data !== null && data !== undefined ? data : "");
    }
    return formData;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!form.ldJsonAutoGenerate && form.ldJson.trim()) {
      try {
        JSON.parse(form.ldJson);
      } catch {
        toast.error("LD JSON must be valid JSON");
        return;
      }
    }

    const payload: Record<string, unknown> = {
      title: form.title,
      slug: form.slug,
      isActive: form.isActive,
      categoryId: form.categoryId,
      description: form.description,
      short_description: form.short_description,
      metaTitle: form.metaTitle,
      metaDescription: form.metaDescription,
      metaTags: form.metaTags,
      tags: form.tags,
      ldJson: form.ldJson,
      ldJsonAutoGenerate: form.ldJsonAutoGenerate,
      imageTitle: form.imageTitle.trim(),
      imageAlt: form.imageAlt.trim(),
      faqs: form.faqs
        .map((faq) => ({
          question: faq.question.trim(),
          answer: faq.answer.trim(),
        }))
        .filter((faq) => faq.question && faq.answer),
    };
    if (form.blogImageUrl instanceof File) {
      payload.blogImageUrl = form.blogImageUrl;
    }

    let formData = new FormData();
    formData = appendForm(formData, payload);

    try {
      const currentEndpoint = endpoints[props.formType];
      const url = form?._id ? currentEndpoint.update : currentEndpoint.create;

      const resp: any = form?._id
        ? await Put(`${url}${form?._id}`, formData, 5000)
        : await Post(url, formData, 5000);

      if (resp.success) {
        const response: any = await Fetch(currentEndpoint.fetchAll);
        if (response?.success) props.setFilteredData(response?.data?.result);
        else window.location.reload();
      } else return toast.error("Failed to update blog");
    } catch (error: any) {
      console.log("Failed to update blog", error);
    } finally {
      props.onClose();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="flex flex-col col-span-2">
          <label htmlFor="title" className="mb-2 font-semibold text-gray-700">
            Title
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={form.title}
            onChange={handleChange}
            className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
          />
        </div>
        <div className="flex flex-col">
          <label
            htmlFor="category"
            className="mb-2 font-semibold text-gray-700"
          >
            Category
          </label>
          <select
            id="categoryId"
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
            className="p-2 border border-gray-300 rounded-lg outline-none"
          >
            <option value="">Select Blog Category</option>
            {categories &&
              categories.map((cat: { _id: string; name: string }) => {
                return (
                  <option key={cat?._id} value={cat?._id}>
                    {cat?.name}
                  </option>
                );
              })}
          </select>
        </div>
        <div className="flex flex-col col-span-3">
          <label htmlFor="slug" className="mb-2 font-semibold text-gray-700">
            Slug
          </label>
          <input
            type="text"
            id="slug"
            name="slug"
            value={form.slug}
            onChange={handleChange}
            placeholder="Leave empty to auto-generate from title"
            className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
          />
          <p className="mt-1 text-xs text-gray-500">
            URL-friendly identifier. Lowercase letters, numbers, and hyphens only.
          </p>
        </div>
        <div className="flex flex-col col-span-3">
          <label
            htmlFor="short_description"
            className="mb-2 font-semibold text-gray-700"
          >
            Short Description
          </label>
          <input
            type="text"
            id="short_description"
            name="short_description"
            onChange={handleChange}
            value={form.short_description}
            className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
          />
        </div>
        <div className="flex flex-col col-span-3">
          <label
            htmlFor="description"
            className="mb-2 font-semibold text-gray-700"
          >
            Description
            <div className="flex flex-col col-span-3">
              <RichTextEditor setState={setForm} data={form.description} />
            </div>
          </label>
        </div>
        <div className="flex flex-col col-span-1">
          <label
            htmlFor="isActive"
            className="mb-2 font-semibold text-gray-700"
          >
            Do you want to activate this blog post?
          </label>
          <ToggleButton setState={setForm} data={form.isActive} />
        </div>
        <div className="flex flex-col col-span-1">
          <label
            htmlFor="blogImageUrl"
            className="mb-2 font-semibold text-gray-700"
          >
            Please upload a file to your server
          </label>
          <ImageUpload
            setState={setForm}
            fieldname="blogImageUrl"
            data={form.blogImageUrl}
          />
          <div className="mt-3 space-y-3">
            <div className="flex flex-col">
              <label
                htmlFor="imageTitle"
                className="mb-2 font-semibold text-gray-700"
              >
                Image Title
              </label>
              <input
                type="text"
                id="imageTitle"
                name="imageTitle"
                value={form.imageTitle}
                onChange={handleChange}
                placeholder="Optional title for the uploaded image"
                className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
              />
            </div>
            <div className="flex flex-col">
              <label
                htmlFor="imageAlt"
                className="mb-2 font-semibold text-gray-700"
              >
                Image Alt
              </label>
              <input
                type="text"
                id="imageAlt"
                name="imageAlt"
                value={form.imageAlt}
                onChange={handleChange}
                placeholder="Describe the image for accessibility"
                className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
              />
            </div>
          </div>
        </div>
      </div>
      <div className="mt-5 border-t border-gray-200 pt-5">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">FAQ Section</h3>
        <div className="space-y-4">
          {form.faqs.map((faq, index) => (
            <div
              key={index}
              className="grid grid-cols-1 gap-3 p-4 border border-gray-200 rounded-lg"
            >
              <div className="flex flex-col">
                <label className="mb-2 font-semibold text-gray-700">
                  Question
                </label>
                <input
                  type="text"
                  value={faq.question}
                  placeholder="Enter question"
                  onChange={(e) => {
                    const copy = [...form.faqs];
                    copy[index] = { ...copy[index], question: e.target.value };
                    setForm({ ...form, faqs: copy });
                  }}
                  className="p-2 border border-gray-300 rounded-lg outline-none"
                />
              </div>
              <div className="flex flex-col">
                <label className="mb-2 font-semibold text-gray-700">
                  Answer
                </label>
                <textarea
                  value={faq.answer}
                  rows={3}
                  placeholder="Enter answer"
                  onChange={(e) => {
                    const copy = [...form.faqs];
                    copy[index] = { ...copy[index], answer: e.target.value };
                    setForm({ ...form, faqs: copy });
                  }}
                  className="p-2 border border-gray-300 rounded-lg outline-none resize-y"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  const copy = form.faqs.filter((_, i) => i !== index);
                  setForm({ ...form, faqs: copy });
                }}
                className="w-fit px-3 py-1 bg-red-500 text-white rounded"
              >
                - Remove
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            setForm({
              ...form,
              faqs: [...form.faqs, { question: "", answer: "" }],
            })
          }
          className="mt-3 text-sm text-primary font-semibold"
        >
          + Add FAQ
        </button>
      </div>
      <div className="mt-5 border-t border-gray-200 pt-5">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">
          Blog Settings
        </h3>
        <div className="grid grid-cols-1 gap-5">
          <div className="flex flex-col">
            <label
              htmlFor="tags"
              className="mb-2 font-semibold text-gray-700"
            >
              Tags
            </label>
            <input
              type="text"
              id="tags"
              name="tags"
              value={tagsInput}
              onChange={(e) => handleTagsChange(e.target.value)}
              placeholder="Anxiety, Therapy, Mental Health"
              className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
            />
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.tags.map((tag, index) => (
                  <div
                    key={`${tag}-${index}`}
                    className="flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full border border-gray-200"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => removeTag(index)}
                      className="text-gray-500 hover:text-gray-700"
                      aria-label={`Remove ${tag}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="mt-5 border-t border-gray-200 pt-5">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">
          SEO Metadata
        </h3>
        <div className="grid grid-cols-1 gap-5">
          <div className="flex flex-col">
            <label
              htmlFor="metaTitle"
              className="mb-2 font-semibold text-gray-700"
            >
              Meta Title
            </label>
            <input
              type="text"
              id="metaTitle"
              name="metaTitle"
              value={form.metaTitle}
              onChange={handleChange}
              className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
            />
          </div>
          <div className="flex flex-col">
            <label
              htmlFor="metaDescription"
              className="mb-2 font-semibold text-gray-700"
            >
              Meta Description
            </label>
            <textarea
              id="metaDescription"
              name="metaDescription"
              rows={3}
              value={form.metaDescription}
              onChange={handleChange}
              className="p-2 border border-gray-300 rounded-lg outline-none resize-y"
            />
          </div>
          <div className="flex flex-col">
            <label
              htmlFor="metaTags"
              className="mb-2 font-semibold text-gray-700"
            >
              Meta Tags
            </label>
            <input
              type="text"
              id="metaTags"
              name="metaTags"
              value={metaTagsInput}
              onChange={(e) => handleMetaTagsChange(e.target.value)}
              placeholder="mental health, therapy, anxiety, counselling"
              className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
            />
            {form.metaTags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.metaTags.map((tag, index) => (
                  <div
                    key={`${tag}-${index}`}
                    className="flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full border border-gray-200"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => removeMetaTag(index)}
                      className="text-gray-500 hover:text-gray-700"
                      aria-label={`Remove ${tag}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="mt-5 border-t border-gray-200 pt-5">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">SEO</h3>
        <div className="grid grid-cols-1 gap-5">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="ldJsonAutoGenerate"
              name="ldJsonAutoGenerate"
              checked={form.ldJsonAutoGenerate}
              onChange={handleLdJsonAutoGenerateChange}
              className="h-4 w-4"
            />
            <label
              htmlFor="ldJsonAutoGenerate"
              className="font-semibold text-gray-700"
            >
              Auto Generate LD JSON (Preview + Save)
            </label>
          </div>
          <div className="flex flex-col">
            <label htmlFor="ldJson" className="mb-2 font-semibold text-gray-700">
              LD JSON
              {form.ldJsonAutoGenerate && (
                <span className="ml-2 text-xs font-normal text-gray-500">
                  (preview — saved value is generated on the server when you save)
                </span>
              )}
            </label>
            <textarea
              id="ldJson"
              name="ldJson"
              rows={12}
              value={form.ldJson}
              onChange={handleLdJsonChange}
              readOnly={form.ldJsonAutoGenerate}
              className="p-2 border border-gray-300 rounded-lg outline-none resize-y font-mono text-sm disabled:bg-gray-50"
            />
          </div>
        </div>
      </div>
      <div className="flex justify-start mt-3 items-center space-x-2">
        <button
          type="submit"
          className="md:col-span-2 mt-2 py-1 bg-primary hover:bg-primary/70 transition-all duration-200 ease-linear text-white rounded-md text-lg w-fit px-3"
        >
          {form._id ? "Update" : "Save"}
          <sup>+</sup>
        </button>
        <button
          type="button"
          onClick={props.onClose}
          className="md:col-span-2 mt-2 py-1 bg-red-600 transition-all duration-200 ease-linear text-white rounded-md text-lg w-fit px-3"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default BlogForm;
