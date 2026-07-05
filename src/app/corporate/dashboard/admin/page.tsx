"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "_id", label: "ID" },
  { key: "name", label: "Name", sortable: true },
  { key: "email", label: "Email ID" },
  { key: "organizationName", label: "Company Name" },
  { key: "mobile", label: "Phone Number" },
  { key: "isActive", label: "Status", sortable: true },
  { key: "createdAt", label: "Date", isDate: true },
];

const Users: React.FC = () => {
  const { data, loading, error } = useFetch(
    endpoints["Corporate_Admin"].fetchAll
  );
  const updatedData = data?.data.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Corporate_Admin"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          columns={columns}
          data={updatedData}
          type="Corporate_Admin"
          pagination_data={paginationData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default Users;
