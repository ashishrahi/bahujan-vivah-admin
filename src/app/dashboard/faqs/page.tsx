"use client";

import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";
import AuthGuard from "@/components/AuthGuard";
import Loader from "@/components/common/Loader";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";

const columns = [
  { key: "_id", label: "ID", sortable: true },
  { key: "url", label: "URL (slug)", sortable: true },
  { key: "question", label: "Question", sortable: true },
  { key: "answer", label: "Answer", sortable: true },
  { key: "isActive", label: "Status", sortable: true },
];

const Faqs: React.FC = () => {
  const { data, loading, error } = useFetch(endpoints["Faq"].fetchAll);
  const updatedData = data?.data?.result;
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData && !error) return <Loader />;

  const operationsAllowed = endpoints["Faq"].operations;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="Faq"
          columns={columns}
          data={updatedData}
          pagination_data={paginationData}
          operationsAllowed={operationsAllowed}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default Faqs;
