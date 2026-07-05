"use client";

import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import { Fetch, Put } from "@/hooks/apiUtils";
import { FormEvent, ChangeEvent, useState } from "react";

interface FaqQueryFormProps {
  onClose?: () => void;
  formType: string;
  data?: FaqQueryState;
  setFilteredData?: (data: FaqQueryState[]) => void;
}

interface FaqQueryState {
  _id: string;
  question: string;
  email: string;
  status: string;
  isAuthenticatedUser?: boolean;
  userId?: {
    firstName?: string;
    lastName?: string;
    email?: string;
  } | null;
  createdAt?: string;
}

const FaqQueryForm: React.FC<FaqQueryFormProps> = (props) => {
  const data = props.data;
  const [form, setForm] = useState<FaqQueryState>({
    _id: data?._id ?? "",
    question: data?.question ?? "",
    email: data?.email ?? "",
    status: data?.status ?? "pending",
    isAuthenticatedUser: data?.isAuthenticatedUser ?? false,
    userId: data?.userId ?? null,
    createdAt: data?.createdAt,
  });

  const userLabel = form.userId
    ? `${form.userId.firstName ?? ""} ${form.userId.lastName ?? ""}`.trim() ||
      form.userId.email ||
      "Registered user"
    : "Guest";

  const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const currentEndpoint = endpoints[props.formType];
      const url = currentEndpoint.update;

      const resp: any = await Put(`${url}${form?._id}`, { status: form.status }, 5000);

      if (resp.success) {
        const response: any = await Fetch(currentEndpoint.fetchAll);
        if (response?.success) props.setFilteredData?.(response?.data?.result);
        else window.location.reload();
        toast.success(resp?.message ?? "Status updated successfully");
      } else {
        toast.error(resp?.message ?? "Failed to update FAQ query");
      }
    } catch (error: any) {
      console.log("Failed to update FAQ query", error);
      toast.error("Failed to update FAQ query");
    } finally {
      props.onClose?.();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col">
          <label className="mb-2 font-semibold text-gray-700">Email</label>
          <p className="text-gray-800 break-all">{form.email}</p>
        </div>

        <div className="flex flex-col">
          <label className="mb-2 font-semibold text-gray-700">User</label>
          <p className="text-gray-800">{userLabel}</p>
        </div>

        <div className="flex flex-col">
          <label className="mb-2 font-semibold text-gray-700">Question</label>
          <p className="text-gray-800 whitespace-pre-wrap">{form.question}</p>
        </div>
      </div>

      <div className="flex flex-col mt-5">
        <label htmlFor="status" className="mb-2 font-semibold text-gray-700">
          Status
        </label>
        <select
          id="status"
          name="status"
          required
          value={form.status}
          onChange={handleChange}
          className="p-2 border border-gray-300 rounded-lg outline-none"
        >
          <option value="pending">Pending</option>
          <option value="answered">Answered</option>
        </select>
      </div>

      <div className="flex justify-start mt-3 items-center space-x-2">
        <button
          type="submit"
          className="md:col-span-2 mt-2 py-1 bg-primary hover:bg-primary/70 transition-all duration-200 ease-linear text-white rounded-md text-lg w-fit px-3"
        >
          Mark Answered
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

export default FaqQueryForm;
