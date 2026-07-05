"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import AccordionTable from "@/components/common/AccordionTable";

const columns = [
  { key: "_id", label: "ID", sortable: true },
  { key: "firstName", label: "Name", sortable: true },
  { key: "country", label: "Country", sortable: true },
  { key: "state", label: "State", sortable: true },
  { key: "city", label: "City", sortable: true },
  { key: "email", label: "Email", sortable: true },
  { key: "gender", label: "Gender", sortable: false },
  { key: "isActive", label: "Status", sortable: false },
  { key: "is_email_verified", label: "Email Verified", sortable: false },
  { key: "createdAt", label: "Date", sortable: true, isDate: true },
];

const Transactions: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints["Transaction"].fetchAll);
  const updatedData = data?.data;
  const paginationData = data?.pagination;
  const summaryData = data?.summary;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Transaction"].operations;
  return (
    <AuthGuard>
      <Wrapper>
        <AccordionTable
          transactions={updatedData}
          pagination_data={paginationData}
          summary_data={summaryData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default Transactions;
