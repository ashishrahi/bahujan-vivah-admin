"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "question", label: "Question", sortable: true },
  { key: "email", label: "Email", sortable: true },
  {
    key: "userId",
    label: "User",
    sortable: false,
    render: (row: any) => {
      if (!row?.userId) return "Guest";
      const name = `${row.userId.firstName ?? ""} ${row.userId.lastName ?? ""}`.trim();
      return name || row.userId.email || "Registered user";
    },
  },
  { key: "status", label: "Status", sortable: true },
  { key: "createdAt", label: "Created At", sortable: true, isDate: true },
];

const FaqQueries: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints["FaqQuery"].fetchAll);
  const updatedData = data?.data?.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["FaqQuery"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="FaqQuery"
          columns={columns}
          data={updatedData}
          pagination_data={paginationData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default FaqQueries;
