"use client";
import Image from "next/image";
import { toast } from "react-toastify";
import { useEffect, useState } from "react";
import { formatDate } from "@/hooks/general";
import { endpoints } from "@/data/endpoints";
import { steps } from "./CompanyAdminFormType";
import ToggleButton from "../common/ToggleButton";
import { Fetch, Post, Put } from "@/hooks/apiUtils";

interface TherapistFormProps {
  data?: any;
  onClose?: any;
  formType: any;
  setFilteredData?: any;
}

const CompanyAdminForm: React.FC<TherapistFormProps> = (props) => {
  const data = props.data;
  const two = steps.slice(1, steps.length);
  const [loading, setLoading] = useState(true);
  const [disable, setDisable] = useState(false);
  const [errorField, setErrorField] = useState<any>("");
  const [updatedFields, setUpdatedFields] = useState<any>(steps);
  const updatedData = {
    ...data,
    _id: data?._id,
    isActive: data?.isActive ?? false,
    organisationId: data?.organizationId,
    dateOfBirth: data?.dateOfBirth ? formatDate(data?.dateOfBirth) : "",
  };
  const [form, setForm] = useState<any>(updatedData);

  useEffect(() => {
    const fetchSpecializations = async () => {
      try {
        const resp: any = await Fetch("public/get-organization-list");
        if (resp.success && resp?.data.list?.length > 0) {
          let { step, fields, title } = steps[0];
          fields = fields.map((field: any) => {
            if (field.name === "organizationId") {
              return { ...field, options: resp?.data?.list };
            }
            return field;
          });
          setUpdatedFields([{ title, step, fields }, ...two]);
        }
      } catch (error) {
        console.log("Error: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSpecializations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, multiple, options }: any = e.target;
    if (multiple) {
      const selectedOptions = Array.from(options)
        .filter((option: any) => option.selected)
        .map((option: any) => option.value);

      setForm({ ...form, [name]: selectedOptions });
    } else setForm({ ...form, [name]: value });
  };

  // Validation function to check if all fields are filled
  const validateForm = () => {
    for (const step of updatedFields) {
      for (const field of step.fields) {
        if (form[field.name] === undefined || form[field.name] === "") {
          setErrorField(field.name);
          toast.error(`Please fill in the ${field.label} field.`);
          return false;
        }
      }
    }
    return true;
  };

  function appendForm(
    form: FormData,
    data: any,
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
        appendForm(form, value, formKey);
      });
    } else if (Array.isArray(data)) {
      data.forEach((item, index) => {
        const makeKey =
          parentKey?.includes("[0]") && parentKey?.replace("[0]", "");
        const formKey = parentKey?.includes("[0]")
          ? `${makeKey}[${index}]`
          : parentKey
          ? `${parentKey}[${index}]`
          : `${index}`;
        appendForm(form, item, formKey);
      });
    } else {
      form.append(parentKey as string, data !== null ? data : "");
    }
    return form;
  }

  const handleSubmit = async () => {
    if (form?.isActive && !validateForm()) return;
    try {
      setDisable(true);

      if (!form?._id) delete form?._id;

      let formData = new FormData();
      formData = appendForm(formData, form);

      const currentEndpoint = endpoints[props.formType];
      const url = form?._id ? currentEndpoint.update : currentEndpoint.create;

      const resp: any = form?._id
        ? await Put(`${url}${form?._id}`, formData, 5000)
        : await Post(url, formData, 5000);

      if (resp.success) {
        const response: any = await Fetch(currentEndpoint.fetchAll);
        if (response?.success) props.setFilteredData(response?.data?.result);
        else window.location.reload(); // TODO: this should be done in future
      } else return toast.error("Failed to update therapist");
    } catch (error: any) {
      console.log("Failed to update blog", error);
    } finally {
      setDisable(false);
      props.onClose();
    }
  };

  if (loading)
    return (
      <div className="flex justify-start text-primary text-2xl">
        Please wait...
      </div>
    );

  return (
    <>
      <div className="relative px-5 w-full overflow-hidden">
        <div
          className={`w-full h-full transition-transform duration-500 ease-in-out transform`}
        >
          <div>
            {updatedFields.map((step: any, index: any) => {
              return (
                <div key={index}>
                  <h2 className="mb-5 relative text-2xl md:text-3xl font-castoro font-semibold mt-8">
                    {step?.title}
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-primary transform origin-left transition-transform scale-x-100 group-hover:scale-x-100"></span>
                  </h2>
                  <div className="grid md:grid-cols-3 gap-2 md:gap-5">
                    {step.fields.map((field: any, index: any) => (
                      <div
                        key={index}
                        className={`w-full ${
                          field?.name === errorField ? "" : "mb-2"
                        }`}
                      >
                        <label
                          htmlFor={field.name}
                          className="block text-sm font-bold text-gray-700"
                        >
                          {field.label}
                        </label>
                        {field.type === "text" || field.type === "email" ? (
                          <input
                            type={field.type}
                            id={field.name}
                            name={field.name}
                            onChange={handleChange}
                            maxLength={field?.maxLength}
                            placeholder={field?.placeholder}
                            value={form[field.name] || ""}
                            className="mt-1 block w-full px-3 py-2 border text-gray-500 font-medium border-gray-300 rounded-md shadow-sm focus:ring-2 focus:outline-none focus:ring-primary/50 focus:border-primary sm:text-sm"
                          />
                        ) : field.type === "date" ? (
                          <input
                            type="date"
                            id={field.name}
                            name={field.name}
                            onChange={handleChange}
                            value={form[field.name] || ""}
                            max={new Date().toISOString().split("T")[0]}
                            className="mt-1 block w-full px-3 py-2 border text-gray-500 font-medium border-gray-300 rounded-md shadow-sm focus:ring-2 focus:outline-none focus:ring-primary/50 focus:border-primary sm:text-sm"
                          />
                        ) : field.type === "select" ? (
                          <select
                            id={field.name}
                            name={field.name}
                            onChange={handleChange}
                            value={form[field.name] || [""]}
                            multiple={field?.multiple ?? false}
                            className="mt-1 block w-full px-2 py-2 border text-gray-400 font-semibold border-gray-300 rounded-md shadow-sm focus:ring-2 focus:outline-none focus:ring-primary/50 focus:border-primary sm:text-sm"
                          >
                            <option value="" disabled>
                              Select {field.label}
                            </option>
                            {field.options?.map((option: any, idx: any) => (
                              <option
                                key={idx}
                                value={
                                  option?._id
                                    ? option?._id
                                    : option?.id
                                    ? option.name
                                    : option
                                }
                              >
                                {option?._id || option?.id
                                  ? option?.name
                                  : option}
                              </option>
                            ))}
                          </select>
                        ) : field.type === "textarea" ? (
                          <textarea
                            id={field.name}
                            name={field.name}
                            value={form[field.name] || ""}
                            onChange={handleChange}
                            className="mt-1 block h-full col-span-2 w-full px-3 py-2 border border-gray-300 text-gray-400 font-semibold focus:ring-2 rounded-md shadow-sm focus:outline-none focus:ring-primary/50 focus:border-primary sm:text-sm"
                          />
                        ) : null}
                        {field?.name === errorField && (
                          <span className="text-red-500 text-xs font-bold">
                            This field is required*
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
            <div className="flex flex-col col-span-3 mt-5">
              <label
                htmlFor="isActive"
                className="mb-2 font-semibold text-gray-700"
              >
                Do you want to activate this admin?
              </label>
              <ToggleButton setState={setForm} data={form.isActive} />
            </div>
            <div className="flex justify-end mt-3 items-center space-x-2">
              <button
                type="button"
                disabled={disable}
                onClick={handleSubmit}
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
          </div>
        </div>
      </div>
    </>
  );
};

export default CompanyAdminForm;
