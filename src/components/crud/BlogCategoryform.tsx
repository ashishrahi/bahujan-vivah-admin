"use client";

import dynamic from "next/dynamic";
import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import ImageUpload from "../common/ImageUpload";
import ToggleButton from "../common/ToggleButton";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import { FormEvent, ChangeEvent, useState, useEffect } from "react";

const RichTextEditor = dynamic(() => import("../common/RichTextEditor"), {
  ssr: false,
});

interface BlogCategoryFormProps {
  onClose?: any;
  formType: any;
  data?: BlogState;
  setPaginate?: any;
  setFilteredData?: any;
}

interface BlogState {
  _id: string;
  type: string;
  name: string;
  isActive: boolean;
  description: string;
}

const BlogCategoryForm: React.FC<BlogCategoryFormProps> = (props) => {
  const data = props.data;
  const [form, setForm] = useState<BlogState>({
    _id: data?._id ?? "",
    type: data?.type ?? "",
    name: data?.name ?? "",
    isActive: data?.isActive ?? true,
    description: data?.description ?? "",
  });

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      const { checked } = e.target as HTMLInputElement;
      setForm((prev) => ({ ...prev, [name]: checked }));
    } else setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const currentEndpoint = endpoints[props.formType];
      const url = form?._id ? currentEndpoint.update : currentEndpoint.create;

      const resp: any = form?._id
        ? await Put(`${url}${form?._id}`, form, 5000)
        : await Post(url, form, 5000);

      if (resp.success) {
        const response: any = await Fetch(currentEndpoint.fetchAll);
        if (response?.success) {
          props.setFilteredData(response?.data?.result);
          props.setPaginate(response?.data?.pagination);
        } else window.location.reload(); // TODO: this should be done in future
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
        <div className="flex flex-col col-span-1">
          <label htmlFor="name" className="mb-2 font-semibold text-gray-700">
            Category Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            required
            value={form.name}
            onChange={handleChange}
            className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
          />
        </div>
        <div className="flex flex-col col-span-1">
          <label htmlFor="type" className="mb-2 font-semibold text-gray-700">
            Category Type
          </label>
          <input
            id="type"
            type="text"
            name="type"
            required
            value={form.type}
            onChange={handleChange}
            className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
          />
        </div>
        <div className="flex flex-col col-span-1">
          <label
            htmlFor="isActive"
            className="mb-2 font-semibold text-gray-700"
          >
            Do you want to activate this blog Category?
          </label>
          <ToggleButton setState={setForm} data={form.isActive} />
        </div>
        <div className="flex flex-col col-span-3">
          <label
            htmlFor="description"
            className="mb-2 font-semibold text-gray-700"
          >
            Short Description
          </label>
          <input
            type="text"
            id="description"
            name="description"
            required
            onChange={handleChange}
            value={form.description}
            className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
          />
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

export default BlogCategoryForm;
