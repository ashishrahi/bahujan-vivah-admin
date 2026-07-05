"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { FaFilter } from "react-icons/fa";
import Loader from "@/components/common/Loader";
import { endpoints } from "@/data/endpoints";
import {
  FOLLOWUP_STATUSES,
  FOLLOWUP_STEPS,
  FollowupListPagination,
  FollowupSequenceRow,
  FollowupStatus,
  FollowupStep,
  formatFollowupStepLabel,
} from "@/data/followup";
import {
  followupStatusTone,
  formatFollowupDate,
  formatFollowupStep,
} from "@/components/followup/followupDisplay";
import FollowupDetailsDrawer from "@/components/followup/FollowupDetailsDrawer";
import FollowupPersonCell from "@/components/followup/FollowupPersonCell";
import { Fetch } from "@/hooks/apiUtils";

type ListFilters = {
  status: FollowupStatus | "";
  currentStep: FollowupStep | "";
  page: number;
  limit: number;
};

const defaultFilters = (): ListFilters => ({
  status: "",
  currentStep: "",
  page: 1,
  limit: 20,
});

const normalizePagination = (
  pagination: Partial<FollowupListPagination> | undefined,
  resultLength: number
): FollowupListPagination => {
  const totalItems = pagination?.totalItems ?? resultLength;
  const itemsPerPage = pagination?.itemsPerPage ?? 20;
  const currentPage = pagination?.currentPage ?? 1;
  const totalPages =
    pagination?.totalPages ?? Math.max(1, Math.ceil(totalItems / itemsPerPage));
  return { totalItems, itemsPerPage, currentPage, totalPages };
};

const FollowupList = () => {
  const [filters, setFilters] = useState<ListFilters>(defaultFilters);
  const [rows, setRows] = useState<FollowupSequenceRow[]>([]);
  const [pagination, setPagination] = useState<FollowupListPagination>(() =>
    normalizePagination(undefined, 0)
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSequence, setSelectedSequence] = useState<FollowupSequenceRow | null>(
    null
  );
  const [drawerOpen, setDrawerOpen] = useState(false);

  const loadList = useCallback(
    async (
      nextFilters: ListFilters,
      options?: { reselectId?: string; silent?: boolean }
    ) => {
      if (!options?.silent) {
        setLoading(true);
      }
      setError(null);

      const params: Record<string, string | number> = {
        page: nextFilters.page,
        limit: nextFilters.limit,
      };
      if (nextFilters.status) params.status = nextFilters.status;
      if (nextFilters.currentStep) params.currentStep = nextFilters.currentStep;

      try {
        const response: any = await Fetch(endpoints.Followup.fetchAll, params);
        const result = (response?.data?.result ?? []) as FollowupSequenceRow[];
        if (result[0]) {
          console.log("FOLLOWUP API ITEM", result[0]);
        }
        setRows(result);
        setPagination(normalizePagination(response?.data?.pagination, result.length));

        if (options?.reselectId) {
          const updated = result.find((row) => row._id === options.reselectId);
          if (updated) {
            setSelectedSequence(updated);
          }
        }
      } catch (err: any) {
        setRows([]);
        setPagination(normalizePagination(undefined, 0));
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load follow-up list"
        );
      } finally {
        if (!options?.silent) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    void loadList(filters);
  }, [filters, loadList]);

  const updateFilters = (patch: Partial<ListFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }));
  };

  const handleReset = () => {
    setFilters(defaultFilters());
  };

  const handleView = (row: FollowupSequenceRow) => {
    setSelectedSequence(row);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setSelectedSequence(null);
  };

  const handleCancelled = async (updated: FollowupSequenceRow) => {
    setSelectedSequence(updated);
    await loadList(filters, { reselectId: updated._id, silent: true });
  };

  if (loading && rows.length === 0 && !error) {
    return <Loader />;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-between sm:items-center">
        <h2 className="text-2xl font-serif text-black">Follow-up sequences</h2>
        <button
          type="button"
          onClick={handleReset}
          className="bg-white text-black border flex gap-2 justify-center items-center border-black outline-none px-2 py-[2px] hover:border-primary rounded-md hover:bg-primary hover:text-white w-fit"
        >
          Clear filters <FaFilter />
        </button>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end">
        <div className="flex flex-col gap-1 min-w-[10rem]">
          <label className="text-xs text-black font-medium font-serif">Status</label>
          <select
            value={filters.status}
            onChange={(e) =>
              updateFilters({ status: e.target.value as FollowupStatus | "" })
            }
            className="border px-2 py-[3px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black w-full"
          >
            <option value="">All</option>
            {FOLLOWUP_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1 min-w-[10rem]">
          <label className="text-xs text-black font-medium font-serif">
            Current step
          </label>
          <select
            value={filters.currentStep}
            onChange={(e) =>
              updateFilters({ currentStep: e.target.value as FollowupStep | "" })
            }
            className="border px-2 py-[3px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black w-full"
          >
            <option value="">All</option>
            {FOLLOWUP_STEPS.map((step) => (
              <option key={step} value={step}>
                {formatFollowupStepLabel(step)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1 min-w-[8rem]">
          <label className="text-xs text-black font-medium font-serif">
            Items per page
          </label>
          <select
            value={filters.limit}
            onChange={(e) =>
              updateFilters({ limit: Number(e.target.value), page: 1 })
            }
            className="border px-2 py-[3px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black w-full"
          >
            {[10, 20, 50].map((items) => (
              <option key={items} value={items}>
                {items}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      {loading && rows.length > 0 && (
        <p className="text-sm text-black/70">Refreshing list…</p>
      )}

      {!error && !loading && rows.length === 0 && (
        <div className="flex flex-col sm:flex-row gap-5 justify-between font-semibold">
          <div className="w-full flex justify-center items-center">
            <Image
              src="/assets/error/no_data_found.avif"
              alt="No follow-up sequences found"
              priority
              width={100}
              height={100}
              unoptimized
              className="w-full max-w-md h-auto object-contain"
            />
          </div>
        </div>
      )}

      {rows.length > 0 && (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead>
                <tr>
                  {[
                    "User",
                    "Therapist",
                    "Internal Therapist Rating",
                    "Status",
                    "Current Step",
                    "Enrolled At",
                    "Last Executed Step",
                    "Last Executed At",
                    "Last Message Step",
                    "Last Message Sent At",
                  ].map((label) => (
                    <th
                      key={label}
                      className="py-2 text-white text-sm font-medium px-4 border-b border-primary bg-primary text-left whitespace-nowrap"
                    >
                      {label}
                    </th>
                  ))}
                  <th className="py-2 text-white text-sm font-medium px-4 border-b border-primary bg-primary text-left whitespace-nowrap">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  console.log("FOLLOWUP ROW", row);
                  return (
                  <tr key={row._id}>
                    <td className="py-2 px-4 border-b border-black/20">
                      <FollowupPersonCell person={row.userId} />
                    </td>
                    <td className="py-2 px-4 border-b border-black/20">
                      <FollowupPersonCell person={row.therapistId} />
                    </td>
                    <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap">
                      {row.internalTherapistRating ?? "-"}
                    </td>
                    <td className="text-xs py-2 px-4 border-b border-black/20">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${followupStatusTone(row.status)}`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap">
                      {formatFollowupStep(row.currentStep)}
                    </td>
                    <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap">
                      {formatFollowupDate(row.enrolledAt)}
                    </td>
                    <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap">
                      {formatFollowupStep(row.lastExecutedStep)}
                    </td>
                    <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap">
                      {formatFollowupDate(row.lastExecutedAt)}
                    </td>
                    <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap">
                      {formatFollowupStep(row.lastMessageStep)}
                    </td>
                    <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap">
                      {formatFollowupDate(row.lastMessageSentAt)}
                    </td>
                    <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleView(row)}
                        className="border border-black text-black rounded-md px-3 py-0.5 text-xs hover:bg-primary hover:text-white transition-colors"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-between sm:items-center mt-4">
            <button
              type="button"
              onClick={() => updateFilters({ page: pagination.currentPage - 1 })}
              disabled={pagination.currentPage <= 1 || loading}
              className="border border-black text-black rounded-md px-4 py-1 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-xs text-center">
              Showing{" "}
              {pagination.totalItems === 0
                ? 0
                : (pagination.currentPage - 1) * pagination.itemsPerPage + 1}{" "}
              to{" "}
              {Math.min(
                pagination.currentPage * pagination.itemsPerPage,
                pagination.totalItems
              )}{" "}
              of {pagination.totalItems} entries
            </span>
            <button
              type="button"
              onClick={() => updateFilters({ page: pagination.currentPage + 1 })}
              disabled={
                pagination.currentPage >= pagination.totalPages || loading
              }
              className="border border-black hover:bg-primary hover:text-white text-black rounded-md px-4 py-1 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      )}

      <FollowupDetailsDrawer
        open={drawerOpen}
        sequence={selectedSequence}
        onClose={handleCloseDrawer}
        onCancelled={handleCancelled}
      />
    </div>
  );
};

export default FollowupList;
