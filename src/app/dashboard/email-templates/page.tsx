"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";
import { endpoints } from "@/data/endpoints";
import useFetch from "@/hooks/useFetch";
import Loader from "@/components/common/Loader";

const columns = [
  { key: "name", label: "Template Name", sortable: true },
  { key: "subject", label: "Email Subject", sortable: true },
  {
    key: "isActive",
    label: "isActive",
    render: (row:any) => row.isActive ? "Active" : "Inactive"
  },
  { key: "createdAt", label: "Created On", sortable: true, isDate: true },
];

const EmailTemplates: React.FC = () => {
  const { data, loading, error } = useFetch(
    endpoints.EmailTemplate.fetchAll
  );

  const updatedData = data?.data?.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="EmailTemplate"
          columns={columns}
          data={updatedData}
          pagination_data={paginationData}
          operationsAllowed={endpoints.EmailTemplate.operations}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default EmailTemplates;