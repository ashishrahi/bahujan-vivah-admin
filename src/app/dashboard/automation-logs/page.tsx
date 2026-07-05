"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";
import Loader from "@/components/common/Loader";
import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";

const renderStatus = (status: string | null | undefined) => {
  if (status === "SUCCESS")
    return <span style={{ color: "green" }}>SUCCESS</span>;
  if (status === "FAILED")
    return <span style={{ color: "red" }}>FAILED</span>;
  if (status === "PARTIAL")
    return <span style={{ color: "#b45309" }}>PARTIAL</span>;
  if (status === "SKIPPED")
    return <span style={{ color: "gray" }}>SKIPPED</span>;
  return <span style={{ color: "orange" }}>PENDING</span>;
};

const columns = [
  { key: "userName", label: "User" },
  { key: "mobile", label: "Mobile" },
  { key: "email", label: "Email" },
  { key: "ruleName", label: "Rule" },
  { key: "Error", label: "Error" },
  { key: "retryCount", label: "Retry", sortable: true },
  {
    key: "emailStatus",
    label: "Email Status",
    render: (row: { emailStatus?: string | null }) =>
      renderStatus(row.emailStatus),
  },
  {
    key: "whatsappStatus",
    label: "WhatsApp Status",
    render: (row: { whatsappStatus?: string | null }) =>
      renderStatus(row.whatsappStatus),
  },
  { key: "status", label: "Status" },
  { key: "executedAt", label: "Executed At", isDate: true, sortable: true },
  { key: "createdAt", label: "Created At", isDate: true, sortable: true },
];

const AutomationLogs: React.FC = () => {

  const { data, loading, error } =
    useFetch(endpoints["AutomationLog"].fetchAll);

  const rows = data?.result || data?.data?.result || [];
  const rawPagination = data?.pagination || data?.data?.pagination;
  const totalItems =
    rawPagination?.totalItems || rows.length || 0;
  const itemsPerPage = rawPagination?.itemsPerPage || 10;
  const currentPage = rawPagination?.currentPage || 1;
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const paginationData = {
    totalItems,
    itemsPerPage,
    currentPage,
    totalPages,
  };

  if (loading && !rows.length && !error) return <Loader />;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="AutomationLog"
          columns={columns}
          data={rows}
          pagination_data={paginationData}
          operationsAllowed={{
            create: false,
            edit: false,
            delete: false,
          }}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default AutomationLogs;