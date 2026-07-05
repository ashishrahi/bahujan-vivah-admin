"use client";

import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import ToggleButton from "../common/ToggleButton";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import { FormEvent, ChangeEvent, useState, useEffect } from "react";

interface CouponFormProps {
  onClose?: any;
  formType: any;
  data?: BlogState;
  setFilteredData?: any;
}

interface BlogState {
  _id: string;
  type: string;
  code: string;
  isActive: boolean;
  usageLimit: number;
  expiryDate: string;
  visibility?: boolean;
  fixDiscount: number;
  description: string;
  currencyType: string;
  specializationId: any;
  discountPercentage: number;
}

const CouponForm: React.FC<CouponFormProps> = (props) => {
  const data = props.data;
  const [categories, setCategories] = useState([]);
  let [form, setForm] = useState<BlogState>({
    _id: data?._id ?? "",
    type: data?.type ?? "",
    code: data?.code ?? "",
    isActive: data?.isActive ?? true,
    usageLimit: data?.usageLimit ?? 0,
    fixDiscount: data?.fixDiscount ?? 0,
    description: data?.description ?? "",
    visibility: data?.visibility ?? false,
    currencyType: data?.currencyType ?? "",
    discountPercentage: data?.discountPercentage ?? 0,
    specializationId: data?.specializationId?._id ?? "",
    expiryDate: (data?.expiryDate && data?.expiryDate.slice(0, 10)) ?? "",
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
    } else
      setForm((prev) => ({
        ...prev,
        [name]: type === "number" ? parseInt(value) : value,
      }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const currentEndpoint = endpoints[props.formType];
      const url = form?._id ? currentEndpoint.update : currentEndpoint.create;
      const updatedForm: any = form;

      if (updatedForm._id === "") delete updatedForm._id;

      const resp: any = updatedForm?._id
        ? await Put(`${url}${form?._id}`, updatedForm, 5000)
        : await Post(url, updatedForm, 5000);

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
          <label htmlFor="code" className="mb-2 font-semibold text-gray-700">
            Coupon Code
          </label>
          <input
            type="text"
            id="code"
            name="code"
            required
            value={form.code}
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
            required
            id="specializationId"
            name="specializationId"
            onChange={handleChange}
            value={form.specializationId}
            className="p-2 border border-gray-300 rounded-lg outline-none"
          >
            <option value="">Select Category</option>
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
        <div className="flex flex-col">
          <label htmlFor="type" className="mb-2 font-semibold text-gray-700">
            Coupon Type
          </label>
          <select
            id="type"
            name="type"
            required
            value={form.type}
            onChange={handleChange}
            className="p-2 border border-gray-300 rounded-lg outline-none"
          >
            <option value="">Select Type</option>
            <option value="fixed">Fixed</option>
            <option value="percentage">Percentage</option>
          </select>
        </div>
        <div className="flex flex-col">
          <label
            htmlFor="currencyType"
            className="mb-2 font-semibold text-gray-700"
          >
            Currency Type
          </label>
          <select
            required
            id="currencyType"
            name="currencyType"
            onChange={handleChange}
            value={form.currencyType}
            className="p-2 border border-gray-300 rounded-lg outline-none"
          >
            <option value="">Select Type</option>
            <option value="INR">INR</option>
            <option value="USD">USD</option>
          </select>
        </div>
        <div className="flex flex-col col-span-1">
          <label
            htmlFor="fixDiscount"
            className="mb-2 font-semibold text-gray-700"
          >
            Fix Discount
          </label>
          <input
            type="number"
            id="fixDiscount"
            required
            name="fixDiscount"
            value={form.fixDiscount}
            onChange={handleChange}
            className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
          />
        </div>
        <div className="flex flex-col col-span-1">
          <label
            htmlFor="discountPercentage"
            className="mb-2 font-semibold text-gray-700"
          >
            Discount Percentage
          </label>
          <input
            type="number"
            id="discountPercentage"
            name="discountPercentage"
            required
            onChange={handleChange}
            value={form.discountPercentage}
            className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
          />
        </div>
        <div className="flex flex-col col-span-1">
          <label
            htmlFor="usageLimit"
            className="mb-2 font-semibold text-gray-700"
          >
            Usage Limit
          </label>
          <input
            required
            type="number"
            id="usageLimit"
            name="usageLimit"
            onChange={handleChange}
            value={form.usageLimit}
            className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
          />
        </div>
        <div className="flex flex-col col-span-1">
          <label
            htmlFor="expiryDate"
            className="mb-2 font-semibold text-gray-700"
          >
            Expiry Date
          </label>
          <input
            type="date"
            required
            id="expiryDate"
            name="expiryDate"
            onChange={handleChange}
            value={form.expiryDate}
            min={new Date().toISOString().split("T")[0]}
            className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
          />
        </div>
        <div className="flex flex-col col-span-1">
          <label
            htmlFor="isActive"
            className="mb-2 font-semibold text-gray-700"
          >
            Do you want to activate this coupon?
          </label>
          <ToggleButton setState={setForm} data={form.isActive} />
        </div>
        <div className="flex flex-col col-span-1">
          <label
            htmlFor="visibility"
            className="mb-2 font-semibold text-gray-700"
          >
            Do you want to show this on website?
          </label>
          <ToggleButton
            formkey="visibility"
            setState={setForm}
            data={form.visibility}
          />
        </div>
        <div className="flex flex-col col-span-2">
          <label
            htmlFor="description"
            className="mb-2 font-semibold text-gray-700"
          >
            Description
          </label>
          <input
            type="text"
            id="description"
            name="description"
            required
            minLength={20}
            value={form.description}
            onChange={handleChange}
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

export default CouponForm;
