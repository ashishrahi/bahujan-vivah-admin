"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "_id", label: "ID", sortable: false },
  { key: "name", label: "Company", sortable: false },
  { key: "industry", label: "Industry", sortable: false },
  { key: "email", label: "Email ID", sortable: false },
  { key: "website", label: "Website", sortable: false },
  { key: "isActive", label: "Status", sortable: true },
  { key: "createdAt", label: "Registered At", sortable: true, isDate: true },
];

const Users: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints["Company"].fetchAll);
  const updatedData = data?.data.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Company"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="Company"
          columns={columns}
          data={updatedData}
          pagination_data={paginationData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default Users;
