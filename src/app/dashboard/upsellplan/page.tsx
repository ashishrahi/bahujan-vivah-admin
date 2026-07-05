"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";
import { endpoints } from "@/data/endpoints";
import useFetch from "@/hooks/useFetch";
import Loader from "@/components/common/Loader";

const columns = [
  { key: "_id", label: "ID", sortable: true },

  { key: "title", label: "Plan Title", sortable: true },

  { key: "type", label: "Plan Type", sortable: true },

  // ✅ DIRECT FIELD
  { key: "benefit", label: "Benefit" },

  { key: "applicableOn", label: "Applies On" },

  {
    key: "isActive",
    label: "Status",
    render: (row: any) => (row.isActive ? "Active" : "Inactive"),
  },

  { key: "createdAt", label: "Created At", sortable: true, isDate: true },
];

const Plans: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints["UpSellForm"].fetchAll);

  const plans = data?.data?.result;
  const paginationData = data?.data?.pagination;

  if (loading && !plans && !error) return <Loader />;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="UpSellForm"
          columns={columns}
          data={plans}
          pagination_data={paginationData}
          operationsAllowed={endpoints["UpSellForm"].operations}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default Plans;
