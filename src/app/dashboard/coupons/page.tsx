"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "_id", label: "ID", sortable: false },
  { key: "code", label: "Code", sortable: false },
  { key: "type", label: "Type", sortable: false },
  { key: "usageLimit", label: "Total Limit", sortable: false },
  { key: "usedCount", label: "Used", sortable: false },
  { key: "isActive", label: "Status", sortable: false },
  { key: "visibility", label: "Visible On website" },
  { key: "expiryDate", label: "Expiry Date", sortable: true, isDate: true },
];

const Therapists: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints["Coupon"].fetchAll);
  const updatedData = data?.data?.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Coupon"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="Coupon"
          columns={columns}
          data={updatedData}
          pagination_data={paginationData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default Therapists;
