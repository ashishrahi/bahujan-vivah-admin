"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "_id", label: "Conversation ID", sortable: false },
  { key: "userName", label: "User Name", sortable: false },
  { key: "therapistName", label: "Therapist Name", sortable: false },
  { key: "reason", label: "Reasoon", sortable: false },
  { key: "paymentStatus", label: "Payment Status", sortable: false },
  { key: "refundStatus", label: "Refund Status", sortable: false },
];

const Conversations: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints["Refunds"].fetchAll);
  const updatedData = data?.data.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Refunds"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="Refunds"
          data={updatedData}
          columns={columns}
          hideStatus={true}
          pagination_data={paginationData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default Conversations;
