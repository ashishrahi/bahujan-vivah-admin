"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "_id", label: "ID", sortable: true },
  { key: "therapist", label: "Therapy Name", sortable: true },
  { key: "category", label: "Category Name", sortable: true },
  { key: "inrPay", label: "Service Price INR", sortable: true },
  { key: "usdPay", label: "Service Price USD", sortable: true },
  { key: "maxInrPrice", label: "User Price USD", sortable: true },
  { key: "maxUsdPrice", label: "User Price USD", sortable: true },
];

const Users: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints["Monetisation"].fetchAll);
  const updatedData = data?.data?.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Monetisation"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          columns={columns}
          data={updatedData}
          type="Monetisation"
          pagination_data={paginationData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default Users;
