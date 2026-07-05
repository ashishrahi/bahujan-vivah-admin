"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { FaEdit } from "react-icons/fa";
import Loader from "@/components/common/Loader";
import Modal from "@/components/common/Modal";
import { endpoints } from "@/data/endpoints";
import { Fetch } from "@/hooks/apiUtils";
import { formatFollowupRuleDate } from "@/components/followup/followupDisplay";
import FollowupSettingsForm from "@/components/followup/FollowupSettingsForm";
import {
  FollowupSettingsData,
  mapSettingsToRows,
  normalizeFollowupSettings,
} from "@/components/followup/followupSettingsUtils";

const TABLE_COLUMNS = [
  "Setting",
  "Current Value",
  "Description",
  "Last Updated",
  "Action",
] as const;

const FollowupSettings = () => {
  const [settings, setSettings] = useState<FollowupSettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadSettings = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setLoading(true);
    }
    setError(null);

    try {
      const response: any = await Fetch(endpoints.Followup.settings);
      if (!response?.success || !response?.data) {
        setError(response?.message || "Failed to load follow-up settings");
        return;
      }

      setSettings(normalizeFollowupSettings(response.data));
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to load follow-up settings"
      );
    } finally {
      if (!options?.silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const rows = useMemo(
    () =>
      settings
        ? mapSettingsToRows(settings, formatFollowupRuleDate)
        : [],
    [settings]
  );

  const handleEdit = () => {
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const handleSettingsSaved = async (data: FollowupSettingsData) => {
    setSettings(normalizeFollowupSettings(data));
    await loadSettings({ silent: true });
  };

  if (loading && !settings && !error) {
    return <Loader />;
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-serif text-black w-fit">Follow-up Settings</h2>
        </div>

        {error && (
          <p className="text-sm text-red-600" role="alert">
            {error}
          </p>
        )}

        {settings && (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead>
                <tr>
                  {TABLE_COLUMNS.map((label) => (
                    <th
                      key={label}
                      className="py-2 text-white text-sm font-medium px-4 border-b border-primary bg-primary text-left whitespace-nowrap"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap font-medium">
                      {row.setting}
                    </td>
                    <td className="text-xs py-2 px-4 border-b border-black/20">
                      {row.currentValue}
                    </td>
                    <td className="text-xs py-2 px-4 border-b border-black/20">
                      {row.description}
                    </td>
                    <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap">
                      {row.lastUpdated}
                    </td>
                    <td className="py-2 px-4 pb-[9px] text-nowrap border-b border-black/20">
                      <button
                        type="button"
                        onClick={handleEdit}
                        className="text-blue-500 mr-1 hover:bg-blue-200 p-1 rounded-md"
                      >
                        <FaEdit size={18} title="Edit" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        formtype="Edit Followup Settings"
        isVisible={modalOpen}
        onClose={handleCloseModal}
      >
        {settings && (
          <FollowupSettingsForm
            data={settings}
            onClose={handleCloseModal}
            onSaved={handleSettingsSaved}
          />
        )}
      </Modal>
    </>
  );
};

export default FollowupSettings;
