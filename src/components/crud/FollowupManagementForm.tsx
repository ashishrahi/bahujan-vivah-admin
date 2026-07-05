"use client";

import { FormEvent, useEffect, useState } from "react";
import { toast } from "react-toastify";
import ToggleButton from "../common/ToggleButton";
import { endpoints } from "@/data/endpoints";
import { Fetch, Patch } from "@/hooks/apiUtils";
import { handleApiError } from "@/utilities/errorHandler";

interface Props {
  data?: any;
  setFilteredData: (data: any) => void;
  onClose: () => void;
}

const FollowupManagementForm: React.FC<Props> = ({
  data,
  setFilteredData,
  onClose,
}) => {
  const [form, setForm] = useState({
    _id: "",
    name: "",
    systemEnabled: true,
    stopExistingSequences: false,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (data) {
      setForm({
        _id: data._id,
        name: data.name,
        systemEnabled: data.systemEnabled ?? data.isEnabled ?? true,
        stopExistingSequences: data.stopExistingSequences ?? false,
      });
    }
  }, [data]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const resp: any = await Patch(endpoints.FollowupManagement.update, {
        systemEnabled: form.systemEnabled,
        stopExistingSequences: form.stopExistingSequences,
      });

      if (resp?.success) {
        const refreshed: any = await Fetch(endpoints.FollowupManagement.fetchAll);
        setFilteredData(refreshed?.data?.result || []);
        toast.success("Follow-up updated successfully");
        onClose();
      } else {
        toast.error(resp?.message || "Failed to update follow-up");
      }
    } catch (error: any) {
      handleApiError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 gap-5">
        <div>
          <label className="font-medium">Followup Name</label>
          <input
            value={form.name}
            disabled
            className="p-2 border rounded-lg w-full bg-gray-100"
          />
        </div>

        <div className="flex items-center justify-between">
          <label className="font-medium">Enable Followup</label>
          <ToggleButton
            data={form.systemEnabled}
            setState={setForm}
            formkey="systemEnabled"
          />
        </div>

        <div className="flex items-center justify-between">
          <label className="font-medium">Stop Existing Sequences When Disabled</label>
          <ToggleButton
            data={form.stopExistingSequences}
            setState={setForm}
            formkey="stopExistingSequences"
          />
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button
          type="submit"
          disabled={loading}
          className="bg-primary text-white px-4 py-2 rounded disabled:opacity-60"
        >
          {loading ? "Saving..." : "Update"}
        </button>

        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default FollowupManagementForm;
