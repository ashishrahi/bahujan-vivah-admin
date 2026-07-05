"use client";

import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import ToggleButton from "../common/ToggleButton";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import { FormEvent, ChangeEvent, useState, useEffect } from "react";

interface OfferFormProps {
  onClose?: any;
  formType: any;
  data?: OfferState;
  setFilteredData?: any;
}

interface OfferState {
  _id: string;
  title: string;
  code?: string;
  couponId: string;
  isActive: boolean;
  description: string;
}

const OfferForm: React.FC<OfferFormProps> = (props) => {
  const data = props.data;
  const [availableCoupons, setAvailableCoupons] = useState([]);
  let [form, setForm] = useState<OfferState>({
    _id: data?._id ?? "",
    title: data?.title ?? "",
    couponId: data?.couponId ?? "",
    isActive: data?.isActive ?? true,
    description: data?.description ?? "",
  });

  useEffect(() => {
    const fetchCoupons = async () => {
      const resp: any = await Fetch("admin/offer/available-coupons");
      if (resp.success) return setAvailableCoupons(resp?.data);
    };
    fetchCoupons();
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
        <div className="flex flex-col">
          <label
            htmlFor="couponId"
            className="mb-2 font-semibold text-gray-700"
          >
            {data?.code ? "Selected Coupon" : "Available Coupon"}
          </label>

          {data?.code ? (
            <input
              disabled={data?.code ? true : false}
              value={data?.code}
              type="text"
              className="p-2 border border-gray-300 rounded-lg outline-none"
            />
          ) : (
            <select
              required
              id="couponId"
              name="couponId"
              onChange={handleChange}
              value={form.couponId}
              className="p-2 border border-gray-300 rounded-lg outline-none"
            >
              <option value="">--Select Coupon--</option>
              {availableCoupons &&
                availableCoupons.map(
                  (coupon: { _id: string; code: string }) => {
                    return (
                      <option key={coupon?._id} value={coupon?._id}>
                        {coupon?.code}
                      </option>
                    );
                  }
                )}
            </select>
          )}
        </div>
        <div className="flex flex-col col-span-1">
          <label htmlFor="title" className="mb-2 font-semibold text-gray-700">
            Offer Title
          </label>
          <input
            type="text"
            id="title"
            required
            name="title"
            value={form.title}
            onChange={handleChange}
            className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
          />
        </div>
        <div className="flex flex-col col-span-1">
          <label
            htmlFor="isActive"
            className="mb-2 font-semibold text-gray-700"
          >
            Do you want to activate this Offer?
          </label>
          <ToggleButton setState={setForm} data={form.isActive} />
        </div>
        <div className="flex flex-col col-span-3">
          <label
            htmlFor="description"
            className="mb-2 font-semibold text-gray-700"
          >
            Offer Description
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

export default OfferForm;
