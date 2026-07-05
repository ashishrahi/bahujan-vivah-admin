"use client";

import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import {
  FormEvent,
  ChangeEvent,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

interface MonetisationFormProps {
  onClose?: any;
  formType: any;
  data?: BlogState;
  setFilteredData?: any;
}

interface BlogState {
  therapistId: string;
  categories: {
    specializationId: string;
    inrPrice: number;
    usdPrice: number;
  }[];
}

const MonetisationForm: React.FC<MonetisationFormProps> = (props) => {
  const data: any = props.data;
  const id = data?._id;

  const [formData, setFormData] = useState({
    inrPay: data?.inrPay ?? 0,
    usdPay: data?.usdPay ?? 0,
  });

  const [form, setForm] = useState<BlogState>({
    therapistId: data?.therapistId ?? "",
    categories: data?.categories ?? [],
  });

  const [categories, setCategories] = useState<any[]>([]);
  const [therapists, setTherapists] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [therapistsLoading, setTherapistsLoading] = useState(false);
  const [isTherapistOpen, setIsTherapistOpen] = useState(false);
  const therapistDropdownRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);

  const fetchTherapists = useCallback(async (pageNumber = 1) => {
    if (loadingRef.current) return;

    loadingRef.current = true;
    setTherapistsLoading(true);
    try {
      const response: any = await Fetch(
        `public/therapist-list?page=${pageNumber}&limit=10`
      );
      const newData = response?.data || response?.data?.result || [];

      setTherapists((prev: any) => {
        const map = new Map();
        [...prev, ...newData].forEach((item) => {
          map.set(item._id, item);
        });
        return Array.from(map.values());
      });

      if (newData.length < 10) {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error fetching therapists:", error);
    } finally {
      loadingRef.current = false;
      setTherapistsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (id) return;
    setPage(1);
    setHasMore(true);
    setTherapists([]);
    fetchTherapists(1);
  }, [id, fetchTherapists]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        therapistDropdownRef.current &&
        !therapistDropdownRef.current.contains(event.target as Node)
      ) {
        setIsTherapistOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      setCategories([]);
      const resp: any = await Fetch(
        `admin/therapist/get-therapist-specializations/${form?.therapistId}`
      );
      if (resp.success) {
        setCategories(resp?.data?.specialization);
        const data = resp.data?.specialization.map((e: any) => {
          return { specializationId: e?._id, inrPay: 0, usdPay: 0 };
        });
        setForm((prev: any) => ({ ...prev, categories: data }));
      }
    };
    if (form?.therapistId && !id) fetchCategories();
  }, [form.therapistId, id]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
    index: number
  ) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      const { checked } = e.target as HTMLInputElement;
      setForm((prev: any) => ({ ...prev, [name]: checked }));
    } else {
      setForm((prev: any) => {
        const updatedCategories = [...prev.categories];
        updatedCategories[index] = {
          ...updatedCategories[index],
          [name]:
            name !== "specializationId"
              ? !value
                ? 0
                : parseInt(value)
              : value,
        };
        return { ...prev, categories: updatedCategories };
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const currentEndpoint = endpoints[props.formType];
      const url = id ? currentEndpoint.update : currentEndpoint.create;

      const updatedResp = form.categories.map((i: any) => {
        if (!i.inrPay) return { ...i, usdPay: 0 };
        else return i;
      });
      const data = {
        data: updatedResp,
        therapistId: form.therapistId,
      };

      const resp: any = id
        ? await Put(`${url}${id}`, formData, 5000)
        : await Post(url, data, 5000);

      if (resp.success) {
        const response: any = await Fetch(currentEndpoint.fetchAll);
        if (response?.success) props.setFilteredData(response?.data?.result);
        else window.location.reload(); // TODO: this should be done in future
      } else return toast.error("Failed to update blog");
    } catch (error: any) {
      console.log("Failed to update amount", error);
    } finally {
      props.onClose();
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {!id && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div
            className="flex flex-col gap-3 mb-4 col-span-3"
            ref={therapistDropdownRef}
          >
            <label htmlFor="therapist-select" className="font-bold">
              Select Therapist:
            </label>
            <div
              id="therapist-select"
              role="button"
              tabIndex={0}
              onClick={() => setIsTherapistOpen(!isTherapistOpen)}
              className="p-2 border border-gray-300 rounded-lg outline-none cursor-pointer bg-white"
            >
              {(() => {
                const selected = therapists.find(
                  (t: any) => String(t._id) === String(form.therapistId)
                );
                return selected
                  ? `${selected.firstName} ${selected.lastName}`
                  : "Select Therapist";
              })()}
            </div>
            {isTherapistOpen && (
              <div className="border border-gray-300 rounded-lg mt-1">
                <div
                  className="max-h-40 overflow-y-auto"
                  onScroll={(e) => {
                    const target = e.currentTarget;
                    const bottom =
                      target.scrollHeight - target.scrollTop <=
                      target.clientHeight + 5;

                    if (bottom && hasMore && !therapistsLoading) {
                      setPage((prevPage) => {
                        const nextPage = prevPage + 1;
                        fetchTherapists(nextPage);
                        return nextPage;
                      });
                    }
                  }}
                >
                  {therapists.map((therapist: any) => (
                    <div
                      key={therapist._id}
                      className={`p-2 cursor-pointer hover:bg-gray-100 ${
                        String(form.therapistId) === String(therapist._id)
                          ? "bg-gray-200"
                          : ""
                      }`}
                      onClick={() => {
                        setForm((prev: any) => ({
                          ...prev,
                          therapistId: therapist._id,
                        }));
                        setIsTherapistOpen(false);
                      }}
                    >
                      {therapist.firstName} {therapist.lastName}
                    </div>
                  ))}
                  {therapistsLoading && (
                    <div className="p-2 text-center text-sm opacity-50">
                      Loading...
                    </div>
                  )}
                  {!hasMore && therapists.length > 0 && (
                    <div className="p-2 text-center text-xs text-gray-400">
                      No more therapists
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
          {categories.map((category, index) => (
            <div key={index} className="col-span-1">
              <div className="flex flex-col gap-3 mb-4">
                <label
                  htmlFor={`specializationId-${index}`}
                  className="font-bold"
                >
                  Category {index + 1}:
                </label>
                <input
                  type="text"
                  id={`specializationId-${index}`}
                  name="specializationId"
                  required
                  disabled
                  value={category.name}
                  onChange={(e) => handleChange(e, index)}
                  className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
                />
                {/* <select
                  required
                  id={`specializationId-${index}`}
                  name="specializationId"
                  onChange={(e) => handleChange(e, index)}
                  value={category.specializationId}
                  className="p-2 border border-gray-300 rounded-lg outline-none"
                >
                  <option value="">Select Category</option>
                  {categories.map((cat: { _id: string; name: string }) => (
                    <option key={cat?._id} value={cat?._id}>
                      {cat?.name}
                    </option>
                  ))}
                </select> */}
              </div>
              <div className="flex flex-col gap-3 mb-4">
                <label
                  htmlFor={`inrPay-${index}`}
                  className="font-semibold text-gray-700"
                >
                  Service Price (in INR)
                </label>
                <input
                  type="number"
                  id={`inrPay-${index}`}
                  name="inrPay"
                  required
                  value={category.inrPay}
                  onChange={(e) => handleChange(e, index)}
                  className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
                />
              </div>
              <div className="flex flex-col gap-3 mb-4">
                <label
                  htmlFor={`usdPay-${index}`}
                  className="font-semibold text-gray-700"
                >
                  Service Price (in USD optional)
                </label>
                <input
                  type="number"
                  id={`usdPay-${index}`}
                  name="usdPay"
                  value={category.usdPay}
                  onChange={(e) => handleChange(e, index)}
                  className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
                />
              </div>
              {/* <button
              type="button"
              onClick={() => handleRemoveCategory(index)}
              className="text-red-600 hover:underline"
            >
              Remove Category
            </button> */}
            </div>
          ))}
        </div>
      )}
      {id && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <p>
            <strong>Therapist Name:</strong> {data?.therapistName}
          </p>
          <p>
            <strong>Specialization:</strong> {data?.specialization}
          </p>
          <p>
            <strong>INR PRICE (paid by user):</strong> {data?.inrPrice}
          </p>
          <p>
            <strong>USD PRICE (paid by user):</strong> {data?.usdPrice}
          </p>
          <div className="flex flex-col gap-3 mb-4">
            <label htmlFor={`inrPay`} className="font-semibold text-gray-700">
              Service Price (in INR)
            </label>
            <input
              type="number"
              id={`inrPay`}
              name="inrPay"
              required
              value={formData.inrPay}
              onChange={(e) =>
                setFormData((prev: any) => ({
                  ...prev,
                  inrPay: parseInt(e.target.value),
                }))
              }
              className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
            />
          </div>
          <div className="flex flex-col gap-3 mb-4">
            <label htmlFor={`usdPay`} className="font-semibold text-gray-700">
              Service Price (in USD optional)
            </label>
            <input
              type="number"
              id={`usdPay`}
              name="usdPay"
              value={formData.usdPay}
              onChange={(e) =>
                setFormData((prev: any) => ({
                  ...prev,
                  usdPay: parseInt(e.target.value),
                }))
              }
              className="p-2 border border-gray-300 !autofill:bg-transparent rounded-lg outline-none"
            />
          </div>
        </div>
      )}
      <div className="flex justify-start mt-3 items-center space-x-2">
        {/* <button
          type="button"
          onClick={handleAddCategory}
          className="py-1 bg-gray-300 hover:bg-gray-400 transition-all duration-200 ease-linear text-gray-800 rounded-md text-lg w-fit px-3"
        >
          Add Category
        </button> */}
        <button
          type="submit"
          className="md:col-span-2 mt-2 py-1 bg-primary hover:bg-primary/70 transition-all duration-200 ease-linear text-white rounded-md text-lg w-fit px-3"
        >
          {id ? "Update" : "Save"}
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

export default MonetisationForm;
