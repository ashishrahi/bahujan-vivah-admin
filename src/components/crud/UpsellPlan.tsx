"use client";

import { useState, FormEvent, ChangeEvent, useEffect } from "react";
import { toast } from "react-toastify";
import { endpoints } from "@/data/endpoints";
import ToggleButton from "../common/ToggleButton";
import { Fetch, Post, Put } from "@/hooks/apiUtils";
import { validateUpSellPlan } from "@/validations/upSellPlan.validation";
import { FaRupeeSign, FaDollarSign } from "react-icons/fa";


interface PlanFormProps {
  data?: any;
  formType: string;
  setFilteredData: (data: any) => void;
  onClose: () => void;
}

interface UpSellFormState {
  _id: string;
  title: string;
  type: "X_PLUS_Y" | "PERCENT";
  description: string[];
  buy: number;
  freeQuantity: number;
  discountPercent: number;
  courseId: string;
  specializationId: string;
  applicableOn: "COURSE" | "SPECIALIZATION";
  isActive: boolean;
  usdPrice: number;
  inrPrice: number;
}

const UpSellForm: React.FC<PlanFormProps> = ({
  data,
  formType,
  setFilteredData,
  onClose,
}) => {
  const [courses, setCourses] = useState<any[]>([]);
  const [specializations, setSpecializations] = useState<any[]>([]);
  const [errors, setErrors] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);

  const RequiredStar = () => (
    <span className="text-red-500 ml-1">*</span>
  );

  /* ---------------- FORM STATE ---------------- */
  const [form, setForm] = useState<UpSellFormState>({
    _id: data?._id ?? "",
    title: data?.title ?? "",
    type: data?.type ?? "X_PLUS_Y",
    description:
      Array.isArray(data?.description) && data.description.length
        ? data.description
        : [""],
    buy: data?.buy ?? 0,
    freeQuantity: data?.freeQuantity ?? 0,
    discountPercent: data?.discountPercent ?? 0,
    courseId: data?.course?._id ?? "",
    specializationId: data?.specialization?._id ?? "",
    applicableOn: data?.applicableOn ?? "COURSE",
    isActive: data?.isActive ?? true,
    usdPrice: data?.usdPrice ?? 0,
    inrPrice: data?.inrPrice ?? 0,
  });


  const selectedCourse = courses.find(
    (c) => c._id === form.courseId
  );

  const perSessionPrice =
    selectedCourse && selectedCourse.sessionOffered
      ? (selectedCourse.inrPrice / selectedCourse.sessionOffered).toFixed(2)
      : null;

  const perSessionPriceUSD =
    selectedCourse && selectedCourse.sessionOffered
      ? (selectedCourse.usdPrice / selectedCourse.sessionOffered).toFixed(2)
      : null;


  const totalPlanSessions =
    form.type === "X_PLUS_Y"
      ? Number(form.buy || 0) + Number(form.freeQuantity || 0)
      : 0;

  const planPerSessionPrice =
    form.inrPrice && totalPlanSessions
      ? (Number(form.inrPrice) / totalPlanSessions).toFixed(2)
      : null;

  const planPerSessionPriceUSD =
    form.usdPrice && totalPlanSessions
      ? (Number(form.usdPrice) / totalPlanSessions).toFixed(2)
      : null;

  useEffect(() => {
    if (form.type === "PERCENT") {
      setForm((prev) => ({
        ...prev,
        applicableOn: "SPECIALIZATION",
      }));
    }

    if (form.type === "X_PLUS_Y") {
      setForm((prev) => ({
        ...prev,
        applicableOn: "COURSE",
      }));
    }
  }, [form.type]);




  /* ---------------- FETCH SPECIALIZATIONS ---------------- */
  useEffect(() => {
    const fetchSpecializations = async () => {
      try {
        const res: any = await Fetch(endpoints.Specialization.fetchAll);
        if (res?.success && Array.isArray(res?.data?.result)) {
          setSpecializations(res.data.result);
        } else {
          setSpecializations([]);
        }
      } catch (err) {
        console.error("Failed to fetch specializations", err);
        setSpecializations([]);
      }
    };
    fetchSpecializations();
  }, []);

  /* ---------------- FETCH COURSES ---------------- */
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res: any = await Fetch(endpoints.Package.fetchAll);
        if (res?.success) {
          setCourses(res.data?.result || []);
        }
      } catch (err) {
        console.error("Failed to fetch courses", err);
      }
    };
    fetchCourses();
  }, []);

  /* ---------------- EDIT MODE FIX ---------------- */
  useEffect(() => {
    if (data?.course?._id) {
      setForm((prev) => ({
        ...prev,
        courseId: String(data.course._id),
      }));
    }

    if (data?.specialization?._id) {
      setForm((prev) => ({
        ...prev,
        specializationId: String(data.specialization?._id),
      }));
    }
  }, [data]);

  /* ---------------- HANDLERS ---------------- */
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "number"
        ? value === ""
          ? ""
          : Number(value)
        : value,
    }));

    if (errors[name]) {
      setErrors((prev: any) => ({
        ...prev,
        [name]: "",
      }));
    }
  };


  /* ---------------- SUBMIT ---------------- */
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const validationErrors = validateUpSellPlan(form, courses);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    setIsLoading(true);

    try {
      const endpoint = endpoints[formType];
      const url = form._id
        ? `${endpoint.update}${form._id}`
        : endpoint.create;

      const payload = {
        title: form.title,
        type: form.type,
        description: form.description.filter(Boolean),
        buy: form.type === "X_PLUS_Y" ? Number(form.buy) : 0,
        freeQuantity:
          form.type === "X_PLUS_Y" ? Number(form.freeQuantity) : 0,
        discountPercent:
          form.type === "PERCENT"
            ? Number(form.discountPercent)
            : 0,
        usdPrice: Number(form.usdPrice),
        inrPrice: Number(form.inrPrice),
        courseId:
          form.type === "X_PLUS_Y" ? form.courseId || null : null,
        specializationId:
          form.type === "PERCENT"
            ? form.specializationId || null
            : null,
        applicableOn: form.applicableOn,
        isActive: form.isActive,
      };

      const resp: any = form._id
        ? await Put(url, payload)
        : await Post(url, payload);

      if (resp?.success) {
        const refreshed: any = await Fetch(
          endpoints.UpSellForm.fetchAll
        );
        setFilteredData(refreshed.data?.result || []);
        toast.success("Plan saved successfully");
        onClose();
      } else {
        toast.error("Failed to save plan");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className={isLoading ? "pointer-events-none opacity-70" : ""}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        {/* ================= BASIC INFORMATION ================= */}

        <div className="md:col-span-2 border-b pb-2">
          <h3 className="text-lg font-semibold">Basic Information</h3>
        </div>

        {/* TITLE */}
        <div>
          <label className="font-semibold">
            Plan Title <RequiredStar />
          </label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            className={`p-2 border rounded-lg w-full ${errors.title ? "border-red-500" : ""}`}
          />
          {errors.title && (
            <p className="text-red-500 text-sm mt-1">
              {errors.title}
            </p>
          )}
        </div>

        {/* TYPE */}
        <div>
          <label className="font-semibold">Plan Type</label>
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            className="p-2 border rounded-lg w-full"
          >
            <option value="X_PLUS_Y">X + Y (2+1, 4+1)</option>
            {/* <option value="PERCENT">% Discount</option> */}
          </select>
        </div>

        {/* DESCRIPTION */}
        <div className="md:col-span-2">
          <label className="font-semibold">
            Description (Bullet Points) <RequiredStar />
          </label>

          <div className="space-y-2 mt-2">
            {form.description.map((text, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={text}
                  required
                  placeholder={`Bullet ${index + 1}`}
                  onChange={(e) => {
                    const copy = [...form.description];
                    copy[index] = e.target.value;
                    setForm({ ...form, description: copy });
                  }}
                  className={`p-2 border rounded-lg w-full ${errors.description ? "border-red-500" : ""}`}
                />

                {form.description.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const copy = form.description.filter(
                        (_, i) => i !== index
                      );
                      setForm({ ...form, description: copy });
                    }}
                    className="px-3 bg-red-500 text-white rounded"
                  >
                    −
                  </button>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                description: [...form.description, ""],
              })
            }
            className="mt-3 text-sm text-primary font-semibold"
          >
            + Add bullet
          </button>

          {errors.description && (
            <p className="text-red-500 text-sm mt-2">
              {errors.description}
            </p>
          )}
        </div>

        {/* ================= OFFER CONFIGURATION ================= */}

        <div className="md:col-span-2 border-b pt-4 pb-2">
          <h3 className="text-lg font-semibold">Offer Configuration</h3>
        </div>

        {/* X + Y */}
        {form.type === "X_PLUS_Y" && (
          <>
            {/* Buy */}
            <div>
              <label>
                Buy <RequiredStar />
              </label>
              <input
                type="number"
                name="buy"
                value={form.buy}
                min={0}
                placeholder="Enter buy quantity"
                onChange={handleChange}
                className={`p-2 border rounded-lg w-full ${errors.buy ? "border-red-500" : ""}`}
              />
              {errors.buy && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.buy}
                </p>
              )}
            </div>

            {/* Free Quantity */}
            <div>
              <label>
                Free Quantity <RequiredStar />
              </label>
              <input
                type="number"
                name="freeQuantity"
                value={form.freeQuantity}
                onChange={handleChange}
                min={0}
                placeholder="Enter free quantity"
                className={`p-2 border rounded-lg w-full ${errors.freeQuantity ? "border-red-500" : ""}`}
              />
              {errors.freeQuantity && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.freeQuantity}
                </p>
              )}
            </div>

            

            {/* Sessions */}
            {/* <div>
              <label>
                Sessions <RequiredStar />
              </label>
              <select
                name="specializationId"
                value={form.specializationId}
                onChange={handleChange}
                className={`p-2 border rounded-lg w-full ${errors.specializationId ? "border-red-500" : ""}`}
              >
                <option value="">Select Session Types</option>
                {specializations.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.sessionOffered
                      ? `${s.category} / ${s.sessionOffered} Session${s.sessionOffered > 1 ? "s" : ""} / ₹${s.inrPrice}`
                      : `${s.name} / ₹${s.inrPrice}`}
                  </option>
                ))}
              </select>
              {errors.specializationId && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.specializationId}
                </p>
              )}
            </div> */}
            {/* Packages */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">

              {/* PACKAGES DROPDOWN */}

              <div>
                <label>
                  Packages <RequiredStar />
                </label>

                <select
                  name="courseId"
                  value={form.courseId}
                  onChange={handleChange}
                  className={`p-2 border rounded-lg w-full ${errors.courseId ? "border-red-500" : ""
                    }`}
                >
                  <option value="">Select Package</option>

                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {`${c.category} • ${c.sessionOffered} Session${c.sessionOffered > 1 ? "s" : ""
                        } • ₹${c.inrPrice} / $${c.usdPrice}`}
                    </option>
                  ))}
                </select>
              </div>


              {/* PACKAGE DETAILS */}

              {selectedCourse && (
                <div className="flex gap-4 mt-3">

                  {/* INR */}

                  <div className="p-4 border rounded-xl bg-white shadow-sm w-48">
                    <p className="text-xs text-gray-500 mb-2">INR</p>

                    <p className="text-lg font-semibold">
                      ₹ {selectedCourse.inrPrice}
                    </p>

                    <p className="text-green-600 text-sm">
                      ₹ {perSessionPrice} / session
                    </p>

                    <div className="border-t mt-3 pt-2 text-sm text-gray-500">
                      Sessions {selectedCourse.sessionOffered}
                    </div>
                  </div>

                  {/* USD */}

                  <div className="p-4 border rounded-xl bg-white shadow-sm w-48">
                    <p className="text-xs text-gray-500 mb-2">USD</p>

                    <p className="text-lg font-semibold">
                      $ {selectedCourse.usdPrice}
                    </p>

                    <p className="text-green-600 text-sm">
                      $ {perSessionPriceUSD} / session
                    </p>

                    <div className="border-t mt-3 pt-2 text-sm text-gray-500">
                      Sessions {selectedCourse.sessionOffered}
                    </div>
                  </div>

                </div>
              )}

            </div>

          </>
        )}

        {/* % Discount */}
        {form.type === "PERCENT" && (
          <>
            <div>
              <label>
                Discount % <RequiredStar />
              </label>
              <input
                type="number"
                name="discountPercent"
                value={form.discountPercent}
                onChange={handleChange}
                min={0}
                max={100}
                className={`p-2 border rounded-lg w-full ${errors.discountPercent ? "border-red-500" : ""}`}
              />
              {errors.discountPercent && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.discountPercent}
                </p>
              )}
            </div>

            <div>
              <label>
                Sessions <RequiredStar />
              </label>
              <select
                name="specializationId"
                value={form.specializationId}
                onChange={handleChange}
                className={`p-2 border rounded-lg w-full ${errors.specializationId ? "border-red-500" : ""}`}
              >
                <option value="">Select Session Types</option>
                {specializations.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.sessionOffered
                      ? `${s.category} / ${s.sessionOffered} Session${s.sessionOffered > 1 ? "s" : ""} / ₹${s.inrPrice}`
                      : `${s.name} / ₹${s.inrPrice}`}
                  </option>
                ))}
              </select>
              {errors.specializationId && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.specializationId}
                </p>
              )}
            </div>
          </>
        )}

        {/* ================= PRICING ================= */}

        <div className="md:col-span-2 border-b pt-4 pb-2">
          <h3 className="text-lg font-semibold">Pricing</h3>
        </div>

        {/* INR PRICE */}
        <div>
          <label>
            Price (INR) <RequiredStar />
          </label>

          <div className="relative">
            <FaRupeeSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />

            <input
              type="number"
              name="inrPrice"
              value={form.inrPrice}
              onChange={handleChange}
              placeholder="Enter price in INR"
              min={1}
              className={`pl-8 pr-2 py-2 border rounded-lg w-full ${errors.inrPrice ? "border-red-500" : ""
                }`}
            />
          </div>

          {errors.inrPrice && (
            <p className="text-red-500 text-sm mt-1">{errors.inrPrice}</p>
          )}

          {/* INR PLAN DETAILS */}
          {form.inrPrice > 0 && totalPlanSessions > 0 && (
            <div className="mt-3 p-3 rounded-lg border border-yellow-200 bg-yellow-50 text-sm">

              <p className="font-semibold text-gray-700 mb-2">
                Plan Details (INR)
              </p>

              <div className="flex justify-between">
                <span className="text-gray-500">Plan Price</span>
                <span className="font-semibold">
                  ₹ {form.inrPrice}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Per Session</span>
                <span className="font-semibold text-green-600">
                  ₹ {planPerSessionPrice}
                </span>
              </div>

              <div className="flex justify-between border-t pt-2 mt-2">
                <span className="text-gray-500">Total Sessions</span>
                <span className="font-semibold">
                  {totalPlanSessions}
                </span>
              </div>

            </div>
          )}
        </div>

        {/* USD PRICE */}
        <div>
          <label>
            Price (USD) <RequiredStar />
          </label>

          <div className="relative">
            <FaDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />

            <input
              type="number"
              name="usdPrice"
              value={form.usdPrice}
              onChange={handleChange}
              placeholder="Enter price in USD"
              min={1}
              className={`pl-8 pr-2 py-2 border rounded-lg w-full ${errors.usdPrice ? "border-red-500" : ""
                }`}
            />
          </div>

          {errors.usdPrice && (
            <p className="text-red-500 text-sm mt-1">{errors.usdPrice}</p>
          )}

          {/* USD PLAN DETAILS */}
          {form.usdPrice > 0 && totalPlanSessions > 0 && (
            <div className="mt-3 p-3 rounded-lg border border-yellow-200 bg-yellow-50 text-sm">

              <p className="font-semibold text-gray-700 mb-2">
                Plan Details (USD)
              </p>

              <div className="flex justify-between">
                <span className="text-gray-500">Plan Price</span>
                <span className="font-semibold">
                  $ {form.usdPrice}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Per Session</span>
                <span className="font-semibold text-green-600">
                  $ {planPerSessionPriceUSD}
                </span>
              </div>

              <div className="flex justify-between border-t pt-2 mt-2">
                <span className="text-gray-500">Total Sessions</span>
                <span className="font-semibold">
                  {totalPlanSessions}
                </span>
              </div>

            </div>
          )}
        </div>


        {/* ================= STATUS ================= */}

        <div className="md:col-span-2 border-b pt-4 pb-2">
          <h3 className="text-lg font-semibold">Status</h3>
        </div>

        <div>
          <ToggleButton
            data={form.isActive}
            setState={() =>
              setForm((p) => ({
                ...p,
                isActive: !p.isActive,
              }))
            }
          />
        </div>

      </div>

      <div className="flex gap-3 mt-6">
        <button
          type="submit"
          disabled={isLoading}
          className="bg-primary text-white px-4 py-2 rounded"
        >
          {isLoading ? "Saving..." : form._id ? "Update" : "Save"}
        </button>

        <button
          type="button"
          onClick={onClose}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default UpSellForm;