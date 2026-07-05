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
  { key: "sentToUsersAt", label: "Last Send", sortable: false, isDate: true },
  { key: "notificationCount", label: "Notification Count", sortable: false },
  { key: "isActive", label: "Offer Status", sortable: false },
  { key: "expiryDate", label: "Expiry Date", sortable: true, isDate: true },
];

const Therapists: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints["Offer"].fetchAll);
  const updatedData = data?.data?.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Offer"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="Offer"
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
