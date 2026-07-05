"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";
import { endpoints } from "@/data/endpoints";
import useFetch from "@/hooks/useFetch";
import Loader from "@/components/common/Loader";

const columns = [
  { key: "eventName", label: "Event Name", sortable: true },
  { key: "description", label: "Description", sortable: true },
  { key: "isActive", label: "Status", sortable: true },
  { key: "createdAt", label: "Created On", sortable: true, isDate: true },
];

const EventTypes: React.FC = () => {

  const { data, loading, error } = useFetch(
    endpoints.EventType.fetchAll
  );

  const updatedData = data?.data?.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="EventType"
          columns={columns}
          data={updatedData}
          pagination_data={paginationData}
          operationsAllowed={endpoints.EventType.operations}
        />
      </Wrapper>
    </AuthGuard>
  );

};

export default EventTypes;