import React from "react";
import * as XLSX from "xlsx";
import { toast } from "react-toastify";
import { Fetch } from "@/hooks/apiUtils";
import { endpoints } from "@/data/endpoints";
import { formatDate } from "@/hooks/general";

const GenerateExcelAllButton = ({
  type,
  total,
  filters = {},
}: {
  type: any;
  total: any;
  filters?: Record<string, any>;
}) => {
  const handleGenerateExcel = async () => {
    const fetchEndpoint = endpoints[type]?.fetchAll;
    const response: any = await Fetch(fetchEndpoint, {
      ...filters,
      page: 1,
      limit: total,
    });
    const data =
      response?.data?.result && response?.data?.result?.length > 0
        ? response?.data?.result || []
        : response?.data || [];

    if (!data || data.length === 0) {
      return toast.error("No data available to generate Excel file.");
    }

    const results = data.map(({ __v, createdAt, updatedAt, ...rest }: any) => ({
      ...rest,
      ...(createdAt ? { createdAt: formatDate(createdAt) } : {}),
      ...(updatedAt ? { updatedAt: formatDate(updatedAt) } : {}),
    }));

    try {
      // Ensure all objects have the same keys
      const allKeys = Array.from(
        new Set(results.flatMap((item: any) => Object.keys(item)))
      ).sort(); // Sort keys alphabetically

      // Reconstruct the data with sorted keys
      const sortedData = results.map((item: any) =>
        allKeys.reduce((acc: any, key: any) => {
          acc[key] = item[key] ?? "";
          return acc;
        }, {} as Record<string, any>)
      );

      const worksheet = XLSX.utils.json_to_sheet(sortedData);
      const workbook = XLSX.utils.book_new();

      // Auto-adjust column width based on max text length
      const columnWidths = allKeys.map((key: any) => ({
        wch: Math.max(
          key.length, // Column header width
          ...sortedData.map((row: any) =>
            row[key] ? row[key].toString().length : 0
          )
        ),
      }));

      worksheet["!cols"] = columnWidths; // Apply column width settings

      XLSX.utils.book_append_sheet(workbook, worksheet, "Data Items");

      const timestamp = new Date().toISOString().replace(/[:.-]/g, "_");
      const filename = `${timestamp}.xlsx`;

      XLSX.writeFile(workbook, filename);
    } catch (error) {
      console.error("Error generating Excel file:", error);
      toast.error(
        "An error occurred while generating the Excel file. Please try again."
      );
    }
  };

  return (
    <div className="flex">
      <button
        onClick={handleGenerateExcel}
        className="bg-primary px-4 rounded-lg text-sm text-white"
      >
        Download All
      </button>
    </div>
  );
};

export default GenerateExcelAllButton;
