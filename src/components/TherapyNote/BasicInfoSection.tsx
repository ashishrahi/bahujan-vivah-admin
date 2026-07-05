"use client";

import { endpoints } from "@/data/endpoints";
import SearchableDropdown from "../crud/SearchableDropdown";

const BasicInfoSection = ({ form, setForm, errors, clearFieldError }: any) => {
  return (
    <div className="border p-5 rounded-xl shadow-sm bg-white">
      <h3 className="font-semibold text-lg mb-4">Basic Information</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

        <div data-therapy-note-field="user_id">
          <label className="block mb-1 text-sm font-medium">User</label>
          <SearchableDropdown
            endpoint={endpoints.User.fetchAll}
            singleEndpoint={endpoints.User.read}
            value={form.user_id}
            onChange={(val: string) => {
              setForm((prev: any) => ({ ...prev, user_id: val }));
              clearFieldError("user_id");
            }}
            placeholder="Search User"
          />
          {errors.user_id && <p className="text-red-500 text-xs">{errors.user_id}</p>}
        </div>

        <div data-therapy-note-field="therapist_id">
          <label className="block mb-1 text-sm font-medium">Therapist</label>
          <SearchableDropdown
            endpoint={endpoints.Therapist.fetchAll}
            labelKey="firstName"
            singleEndpoint={endpoints.Therapist.read}
            placeholder="Search Therapist"
            value={form.therapist_id}
            onChange={(val: string) => {
              setForm((prev: any) => ({ ...prev, therapist_id: val }));
              clearFieldError("therapist_id");
            }}
          />
          {errors.therapist_id && <p className="text-red-500 text-xs">{errors.therapist_id}</p>}
        </div>

      </div>
    </div>
  );
};

export default BasicInfoSection;