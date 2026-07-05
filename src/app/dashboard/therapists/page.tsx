"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "_id", label: "ID", sortable: false },
  { key: "name", label: "Name", sortable: false },
  { key: "email", label: "Email", sortable: false },
  { key: "isActive", label: "Status", sortable: false },
  { key: "mobile", label: "Phone number", sortable: false },
  { key: "isEmailVerified", label: "Email Verified", sortable: true },
  { key: "showOnPortal", label: "Portal Visibility", sortable: false },
  { key: "isManuallyDisabled", label: "Auto Assign", sortable: false },
];

const Therapists: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints["Therapist"].fetchAll);
  const updatedData = data?.data?.therapists || data?.data.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Therapist"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="Therapist"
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
