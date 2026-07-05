"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "_id", label: "ID", sortable: true },
  { key: "fullName", label: "Name", sortable: true },
  { key: "phoneNumber", label: "Phone Number", sortable: true },
  { key: "pocMail", label: "Email", sortable: true },
  { key: "approxEmployees", label: "Employee Req.", sortable: true },
  { key: "createdAt", label: "Date", sortable: true, isDate: true },
];

const Enquirys: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints["Enquiry"].fetchAll);
  const updatedData = data?.data.result;
  const paginationData = data?.data.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Enquiry"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="Enquiry"
          columns={columns}
          data={updatedData}
          pagination_data={paginationData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default Enquirys;
