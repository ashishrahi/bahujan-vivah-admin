"use client";

import React, { useEffect, useState } from "react";
import { Fetch } from "@/hooks/apiUtils";

interface Props {
  values: {
    sourcename: string;
    utm_campaign: string;
    utm_medium: string;
  };
  onFilterChange: (
    key: "sourcename" | "utm_campaign" | "utm_medium",
    value: string
  ) => void;
}

const UserFilters: React.FC<Props> = ({ values, onFilterChange }) => {
  const [sourceOptions, setSourceOptions] = useState<string[]>([]);
  const [campaignOptions, setCampaignOptions] = useState<string[]>([]);
  const [mediumOptions, setMediumOptions] = useState<string[]>([]);

  // Load filter options from backend API
  useEffect(() => {
    loadFilterOptions();
  }, []);

  const loadFilterOptions = async () => {
    try {
      const res: any = await Fetch("admin/user/user-filter-options");

      setSourceOptions(res?.data?.sourcename || []);
      setCampaignOptions(res?.data?.utm_campaign || []);
      setMediumOptions(res?.data?.utm_medium || []);
    } catch (error) {
      console.log("Filter options error:", error);
    }
  };

  return (
    <div className="bg-white border border-gray-200 shadow-sm px-4 py-3 rounded-xl">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Source */}
        <div className="flex flex-col">
          <select
            value={values.sourcename}
            onChange={(e) => onFilterChange("sourcename", e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">All Sources</option>
            {sourceOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* Campaign */}
        <div className="flex flex-col">
          <select
            value={values.utm_campaign}
            onChange={(e) => onFilterChange("utm_campaign", e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">All Campaigns</option>
            {campaignOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {/* Medium */}
        <div className="flex flex-col">
          <select
            value={values.utm_medium}
            onChange={(e) => onFilterChange("utm_medium", e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">All Mediums</option>
            {mediumOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default UserFilters;