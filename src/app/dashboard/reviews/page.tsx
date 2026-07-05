"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "_id", label: "ID", sortable: false },
  { key: "userName", label: "User Name", sortable: false },
  { key: "therapistName", label: "Therapist Name", sortable: false },
  { key: "isActive", label: "Active Status", sortable: true },
  { key: "review", label: "Review", sortable: false },
  { key: "rating", label: "Rating", sortable: true },
];

const Users: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints["Review"].fetchAll);
  const updatedData = data?.data.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Review"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="Review"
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
