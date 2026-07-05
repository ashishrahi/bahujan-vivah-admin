"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";
import Loader from "@/components/common/Loader";
import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";

const columns = [
  { key: "userName", label: "User" },
  { key: "therapistName", label: "Therapist" },
  {
    key: "therapyDateTime",
    label: "Session Date",
    isDate: true,
    sortable: true,
  },
  {
    key: "createdAt",
    label: "Created At",
    isDate: true,
    sortable: true,
  },
];

const TherapyNotes: React.FC = () => {

  const { data, loading, error } =
    useFetch(endpoints["TherapyNotes"].fetchAll);

  const rows = data?.result || data?.data?.result || [];

  const rawPagination = data?.pagination || data?.data?.pagination;

  const totalItems =
    rawPagination?.totalItems || rows.length || 0;

  const itemsPerPage = rawPagination?.itemsPerPage || 10;

  const currentPage = rawPagination?.currentPage || 1;

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const paginationData = {
    totalItems,
    itemsPerPage,
    currentPage,
    totalPages,
  };

  if (loading && !rows.length && !error) return <Loader />;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="TherapyNotes"
          columns={columns}
          data={rows}
          pagination_data={paginationData}
          operationsAllowed={{
            create: true,
            read: true,
            update: true,
            delete: true,
          }}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default TherapyNotes;