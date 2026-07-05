"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";
import Loader from "@/components/common/Loader";
import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";

const columns = [
  { key: "ruleName", label: "Action Name", sortable: true },

  { key: "priority", label: "Run Order", sortable: true },

  { key: "triggerType", label: "Run When" },

  { key: "maxRetry", label: "Retry Attempts" },

  {
    key: "isActive",
    label: "isActive",
    render: (row:any) => row.isActive ? "Active" : "Inactive"
  },

  { key: "createdAt", label: "Created On", isDate: true, sortable: true },
];

const AutomationRules: React.FC = () => {

  const { data, loading, error } =
    useFetch(endpoints["AutomationRule"].fetchAll);

  const updatedData = data?.data?.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed =
    endpoints["AutomationRule"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="AutomationRule"
          columns={columns}
          data={updatedData}
          pagination_data={paginationData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default AutomationRules;