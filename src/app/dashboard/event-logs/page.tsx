"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";
import { endpoints } from "@/data/endpoints";
import useFetch from "@/hooks/useFetch";
import Loader from "@/components/common/Loader";

const columns = [
  { key: "user_id", label: "User ID", sortable: true },
  { key: "event_type", label: "Event Type", sortable: true },
  { key: "event_timestamp", label: "Event Time", sortable: true, isDate: true },
  { key: "createdAt", label: "Logged At", sortable: true, isDate: true },
];

const EventLogs: React.FC = () => {

  const { data, loading, error } = useFetch(
    endpoints.EventLog.fetchAll
  );

  const updatedData = data?.data?.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="EventLog"
          columns={columns}
          data={updatedData}
          pagination_data={paginationData}
          operationsAllowed={endpoints.EventLog.operations}
        />
      </Wrapper>
    </AuthGuard>
  );

};

export default EventLogs;