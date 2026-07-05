"use client";

import React from "react";

type TableDateRangeFilterProps = {
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
};

/** Date range inputs used in Admin table filters (Table.tsx). */
const TableDateRangeFilter: React.FC<TableDateRangeFilterProps> = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}) => (
  <div className="flex space-x-2">
    <div className="flex flex-col gap-1">
      <label className="text-xs text-black font-medium font-serif">
        Start Time:
      </label>
      <input
        type="date"
        value={startDate as any}
        onChange={(e) => onStartDateChange(e.target.value)}
        max={endDate as any}
        className="border px-2 py-[2px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black"
      />
    </div>
    <div className="flex flex-col gap-1">
      <label className="text-xs text-black font-medium font-serif">
        End Time:
      </label>
      <input
        type="date"
        value={endDate as any}
        onChange={(e) => onEndDateChange(e.target.value)}
        min={startDate as any}
        className="border px-2 py-[2px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black"
      />
    </div>
  </div>
);

export default TableDateRangeFilter;
