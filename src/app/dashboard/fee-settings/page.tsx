"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "category", label: "Category", sortable: true },
  { key: "name", label: "Name", sortable: true },
  { key: "feeType", label: "Type", sortable: true },
  {
    key: "value",
    label: "Pricing",
    sortable: true,
    render: (row: any) => {
      if (row?.feeType === "PERCENTAGE") {
        const percentage = Number(row?.value);
        return `${Number.isFinite(percentage) ? percentage : 0}%`;
      }
      const inr = Number(row?.inrPrice);
      const usd = Number(row?.usdPrice);
      const safeInr = Number.isFinite(inr) ? inr : 0;
      const safeUsd = Number.isFinite(usd) ? usd : 0;
      return `INR: ₹${safeInr} | USD: $${safeUsd}`;
    },
  },
  { key: "applyOn", label: "Apply On", sortable: true },
  { key: "countryCode", label: "Country", sortable: true },
  { key: "sortOrder", label: "Priority", sortable: true },
  { key: "isActive", label: "Status", sortable: true },
];

const FeeSettingsPage: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints.FeeSetting.fetchAll);
  const rows = data?.data?.result;
  const paginationData = data?.data?.pagination;

  if (loading && !rows && !error) return <Loader />;

  const operationsAllowed = endpoints.FeeSetting.operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="FeeSetting"
          columns={columns}
          data={rows}
          pagination_data={paginationData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default FeeSettingsPage;
