"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "conversationId", label: "Conversation ID", sortable: false },
  { key: "userName", label: "User Name", sortable: false },
  { key: "therapistName", label: "Therapist Name", sortable: false },
  {
    key: "lastMessageTime",
    label: "Last Message Time",
    sortable: false,
    isDate: true,
  },
];

const Conversations: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints["Conversation"].fetchAll);
  const updatedData = data?.data.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Conversation"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="Conversation"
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
