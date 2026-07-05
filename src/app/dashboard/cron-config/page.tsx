"use client";

import AuthGuard from "@/components/AuthGuard";
import Wrapper from "@/components/common/Wrapper";
import TableComponent from "@/components/common/Table";
import Loader from "@/components/common/Loader";
import useFetch from "@/hooks/useFetch";
import { endpoints } from "@/data/endpoints";

const columns = [
  { key: "name", label: "Cron Name", sortable: true },
  { key: "frequencyLabel", label: "Frequency" },
  {
    key: "isActive",
    label: "isActive",
    render: (row:any) => row.isActive ? "Active" : "Inactive"
  },
  { key: "status", label: "status"},
  { key: "createdAt", label: "Created At", isDate: true, sortable: true },
  { key: "lastRunAt", label: "lastExecutedAt", isDate: true, sortable: true },
  { key: "updatedAt", label: "Updated At", isDate: true, sortable: true },
];

const CronManagement: React.FC = () => {

  const { data, loading, error } =
    useFetch(endpoints["Cron"].fetchAll);

  const updatedData = data?.data?.result || [];
  const paginationData = data?.data?.pagination;

  if (loading && !updatedData.length && !error)
    return <Loader />;

  return (
    <AuthGuard>
      <Wrapper>
        <TableComponent
          type="Cron"
          columns={columns}
          data={updatedData}
          pagination_data={paginationData}
          operationsAllowed={{
            create: false,
            update: true,
            delete: false,
            read: true,
          }}
        />
      </Wrapper>
    </AuthGuard>
  );
};

export default CronManagement;