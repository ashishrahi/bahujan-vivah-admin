"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "_id", label: "ID", sortable: true },
  { key: "name", label: "Therapy", sortable: true },
  { key: "inrPrice", label: "Price (in INR)", sortable: true },
  { key: "usdPrice", label: "Price (in USD)", sortable: true },
  { key: "isActive", label: "Active Status", sortable: true },
];

const Users: React.FC = () => {
  const { data, loading, error } = useFetch(
    endpoints["Specialization"].fetchAll
  );
  const updatedData = data?.data?.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Specialization"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          columns={columns}
          data={updatedData}
          type="Specialization"
          pagination_data={paginationData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default Users;
