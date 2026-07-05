"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "_id", label: "ID", sortable: false },
  { key: "organizationName", label: "Company", sortable: false },
  { key: "specializationName", label: "Category", sortable: false },
  { key: "price", label: "Price", sortable: false },
  { key: "TotalSession", label: "Total Sessions", sortable: false },
  { key: "remainingSessions", label: "Remaining Sessions", sortable: false },
  { key: "isActive", label: "Status", sortable: true },
  { key: "createdAt", label: "Registered At", sortable: true, isDate: true },
];

const Users: React.FC = () => {
  const { data, loading, error } = useFetch(
    endpoints["Corporate_Package"].fetchAll
  );
  const updatedData = data?.data.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Corporate_Package"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          columns={columns}
          data={updatedData}
          type="Corporate_Package"
          pagination_data={paginationData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default Users;
