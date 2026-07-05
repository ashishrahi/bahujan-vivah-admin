"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";
import { endpoints } from "@/data/endpoints";
import useFetch from "@/hooks/useFetch";
import Loader from "@/components/common/Loader";

const columns = [
  { key: "templateName", label: "Template Name", sortable: true },
  { key: "templateKey", label: "Template Key", sortable: true },
  { key: "broadcastName", label: "Broadcast Name", sortable: true },
  {
    key: "isActive",
    label: "isActive",
    render: (row:any) => row.isActive ? "Active" : "Inactive"
  },
  { key: "createdAt", label: "Created On", sortable: true, isDate: true },
];

const WhatsappTemplates: React.FC = () => {

  const { data, loading, error } = useFetch(
    endpoints.WhatsappTemplate.fetchAll
  );

  const updatedData = data?.data?.result || [];
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData.length && !error) return <Loader />;

  return (
    <AuthGuard>
      <Wrapper>

        <TableComponent
          type="WhatsappTemplate"
          columns={columns}
          data={updatedData}
          pagination_data={paginationData}
          operationsAllowed={
            endpoints.WhatsappTemplate.operations
          }
        />

      </Wrapper>
    </AuthGuard>
  );
};

export default WhatsappTemplates;