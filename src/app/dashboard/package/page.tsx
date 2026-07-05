"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "_id", label: "ID", sortable: true },
  { key: "category", label: "Category", sortable: true },
  { key: "inrPrice", label: "Price (in INR)", sortable: true },
  { key: "usdPrice", label: "Price (in USD)", sortable: true },
  { key: "sessionOffered", label: "Session Offered", sortable: true },
  { key: "isActive", label: "Active Status", sortable: true },
];

const Users: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints["Package"].fetchAll);
  const updatedData = data?.data.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Package"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="Package"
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
