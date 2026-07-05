"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";
import { endpoints } from "@/data/endpoints";
import useFetch from "@/hooks/useFetch";
import Loader from "@/components/common/Loader";

const columns = [
  { key: "_id", label: "ID", sortable: true },
  { key: "name", label: "User Name", sortable: true },
  { key: "email", label: "Email ID" },
  { key: "mobile", label: "Phone Number" },
  { key: "organizationName", label: "Company Name" },
  { key: "isActive", label: "Status", sortable: true },
  { key: "createdAt", label: "Date", sortable: true, isDate: true },
];

const Users: React.FC = () => {
  const { data, loading, error } = useFetch(
    endpoints["Corporate_User"].fetchAll
  );
  const updatedData = data?.data.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Corporate_User"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          columns={columns}
          data={updatedData}
          type="Corporate_User"
          pagination_data={paginationData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default Users;
