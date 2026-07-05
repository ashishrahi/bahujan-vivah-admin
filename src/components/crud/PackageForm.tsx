"use client";

import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import ToggleButton from "../common/ToggleButton";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import { FormEvent, ChangeEvent, useState, useEffect } from "react";

interface PackageFormProps {
  onClose?: any;
  formType: any;
  data?: BlogState;
  setFilteredData?: any;
}

interface BlogState {
  _id: string;
  name: string;
  usdPrice: string;
  inrPrice: string;
  isActive: boolean;
  sessionOffered: string;
  specializationId: string;
}

const PackageForm: React.FC<PackageFormProps> = (props) => {
  const data: any = props.data;
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState<BlogState>({
    _id: data?._id ?? "",
    name: data?.name ?? "",
    usdPrice: data?.usdPrice ?? "",
    inrPrice: data?.inrPrice ?? "",
    isActive: data?.isActive ?? true,
    sessionOffered: data?.sessionOffered ?? "",
    specializationId: data?.specializationId ?? "",
  });

  useEffect(() => {
    const fetchCategories = async () => {
      const resp: any = await Fetch("public/specialization/all");
      if (resp.success) return setCategories(resp?.data?.result);
    };
    fetchCategories();
  }, []);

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
        if (response?.success) props.setFilteredData(response?.data?.result);
        else window.location.reload(); // TODO: this should be done in future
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
            Course Name
          </label>
          <input
            type="text"
            required
            id="name"
            name="name"
            value={form.name}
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
            id="specializationId"
            name="specializationId"
            required
            onChange={handleChange}
            disabled={data?.category ? true : false}
            value={form.specializationId}
            className="p-2 border border-gray-300 rounded-lg outline-none"
          >
            <option value="">Select category</option>
            {categories &&
              categories.length > 0 &&
              categories.map((cat: { _id: string; name: string }) => {
                return (
                  <option key={cat?._id} value={cat?._id}>
                    {cat?.name}
                  </option>
                );
              })}
          </select>
        </div>
        <div className="flex flex-col col-span-1">
          <label
            htmlFor="sessionOffered"
            className="mb-2 font-semibold text-gray-700"
          >
            Session Offered
          </label>
          <input
            type="text"
            required
            id="sessionOffered"
            name="sessionOffered"
            onChange={handleChange}
            value={form.sessionOffered}
            className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
          />
        </div>
        <div className="flex flex-col col-span-1">
          <label
            htmlFor="usdPrice"
            className="mb-2 font-semibold text-gray-700"
          >
            Price (in USD)
          </label>
          <input
            type="text"
            required
            id="usdPrice"
            name="usdPrice"
            value={form.usdPrice}
            onChange={handleChange}
            className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
          />
        </div>
        <div className="flex flex-col">
          <label
            htmlFor="inrPrice"
            className="mb-2 font-semibold text-gray-700"
          >
            Price (in INR)
          </label>
          <input
            type="text"
            required
            id="inrPrice"
            name="inrPrice"
            value={form.inrPrice}
            onChange={handleChange}
            className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
          />
        </div>
        <div className="flex flex-col col-span-1">
          <label
            htmlFor="isActive"
            className="mb-2 font-semibold text-gray-700"
          >
            Do you want to activate this Course?
          </label>
          <ToggleButton setState={setForm} data={form.isActive} />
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

export default PackageForm;
