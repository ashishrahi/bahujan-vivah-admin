"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FaEdit, FaFilter } from "react-icons/fa";
import Loader from "@/components/common/Loader";
import NoDataFound from "@/components/common/NoDataFound";
import { endpoints } from "@/data/endpoints";
import {
  FOLLOWUP_STEPS,
  FollowupRuleRow,
  FollowupRulesPagination,
} from "@/data/followup";
import {
  followupRuleStatusTone,
  formatConcernOverrideCount,
  formatFollowupRuleDate,
  formatFollowupRuleDelay,
} from "@/components/followup/followupDisplay";
import FollowupRuleEditModal from "@/components/followup/FollowupRuleEditModal";
import { Fetch } from "@/hooks/apiUtils";

type RulesFilters = {
  search: string;
  status: "all" | "enabled" | "disabled";
  page: number;
  limit: number;
};

const TABLE_COLUMNS = [
  "Step",
  "Status",
  "Delay",
  "Template",
  "Overrides",
  "Updated At",
  "Actions",
] as const;

const defaultFilters = (): RulesFilters => ({
  search: "",
  status: "all",
  page: 1,
  limit: 20,
});

const normalizePagination = (
  pagination: Partial<FollowupRulesPagination> | undefined,
  resultLength: number
): FollowupRulesPagination => {
  const totalItems = pagination?.totalItems ?? resultLength;
  const itemsPerPage = pagination?.itemsPerPage ?? 20;
  const currentPage = pagination?.currentPage ?? 1;
  const totalPages =
    pagination?.totalPages ?? Math.max(1, Math.ceil(totalItems / itemsPerPage));

  return { totalItems, itemsPerPage, currentPage, totalPages };
};

const FollowupRules = () => {
  const [filters, setFilters] = useState<RulesFilters>(defaultFilters);
  const [rules, setRules] = useState<FollowupRuleRow[]>([]);
  const [pagination, setPagination] = useState<FollowupRulesPagination>(() =>
    normalizePagination(undefined, 0)
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRule, setSelectedRule] = useState<FollowupRuleRow | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const debounce = (func: (...args: unknown[]) => void, delay: number) => {
    return (...args: unknown[]) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      debounceTimerRef.current = setTimeout(() => func(...args), delay);
    };
  };

  const loadRules = useCallback(
    async (nextFilters: RulesFilters, options?: { silent?: boolean }) => {
      if (!options?.silent) {
        setLoading(true);
      }
      setError(null);

      const params: Record<string, string | number> = {
        page: nextFilters.page,
        limit: nextFilters.limit,
      };

      const trimmedSearch = nextFilters.search.trim();
      if (trimmedSearch) params.search = trimmedSearch;
      if (nextFilters.status !== "all") params.status = nextFilters.status;

      try {
        const response: any = await Fetch(endpoints.Followup.rules, params);
        if (!response?.success) {
          setRules([]);
          setPagination(normalizePagination(undefined, 0));
          setError(response?.message || "Failed to load follow-up rules");
          return;
        }

        const result = (response?.data ?? []) as FollowupRuleRow[];
        setRules(result);
        setPagination(
          normalizePagination(response?.pagination, result.length)
        );
      } catch (err: any) {
        setRules([]);
        setPagination(normalizePagination(undefined, 0));
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load follow-up rules"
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
    void loadRules(filters);
  }, [filters, loadRules]);

  const applySearch = () => {
    setFilters((prev) => ({ ...prev, search: searchTerm, page: 1 }));
  };

  const updateFilters = (patch: Partial<RulesFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }));
  };

  const handleReset = () => {
    setSearchTerm("");
    setFilters(defaultFilters());
  };

  const handleCreate = () => {
    setSelectedRule(null);
    setModalOpen(true);
  };

  const handleEdit = (rule: FollowupRuleRow) => {
    setSelectedRule(rule);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedRule(null);
  };

  const handleRuleSaved = async () => {
    await loadRules(filters, { silent: true });
  };

  const showEmptyState = !error && !loading && rules.length === 0;

  if (loading && rules.length === 0 && !error) {
    return <Loader />;
  }

  return (
    <>
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-serif text-black w-fit">All Followup Rules</h2>
        <div className="space-x-2 flex">
          <button
            type="button"
            onClick={debounce(handleReset, 1000)}
            className="bg-white text-black border flex gap-2 justify-center items-center border-black outline-none px-2 py-[2px] hover:border-primary rounded-md hover:bg-primary hover:text-white"
          >
            Clear filters <FaFilter />
          </button>
          <button
            className="bg-primary text-white px-4 py-1 rounded-md"
            type="button"
            onClick={handleCreate}
          >
            Add Followup Rule
            <sup>+</sup>
          </button>
        </div>
      </div>

      <div className="pt-2">
        <div className="flex gap-5 justify-between items-end mb-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={searchTerm}
              placeholder="Search here..."
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") applySearch();
              }}
              className="border px-2 py-[2px] placeholder:text-black rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black w-full"
            />
            <button
              type="button"
              className="border px-2 py-[2px] text-base rounded-md text-black border-black hover:bg-primary hover:text-white"
              onClick={debounce(applySearch, 500)}
            >
              Search
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="followup-rules-status"
              className="text-xs text-black font-medium font-serif"
            >
              Active Status:
            </label>
            <select
              id="followup-rules-status"
              value={filters.status}
              onChange={(e) =>
                updateFilters({
                  status: e.target.value as RulesFilters["status"],
                })
              }
              className="border px-2 py-[3px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black"
            >
              <option value="all">All</option>
              <option value="enabled">Active</option>
              <option value="disabled">Inactive</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="followup-rules-limit"
              className="text-xs text-black font-medium font-serif"
            >
              Items Per Page:
            </label>
            <select
              id="followup-rules-limit"
              value={filters.limit}
              onChange={(e) =>
                updateFilters({ limit: Number(e.target.value), page: 1 })
              }
              className="border px-2 py-[3px] rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black"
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
          <p className="text-sm text-red-600 mb-4" role="alert">
            {error}
          </p>
        )}

        {loading && rules.length > 0 && (
          <p className="text-sm text-black/70 mb-4">Refreshing rules…</p>
        )}

        {showEmptyState && (
          <NoDataFound
            type="Followup Rule"
            debounce={debounce}
            handleEdit={handleCreate}
            handleReset={handleReset}
            operationsAllowed={{ create: true }}
          />
        )}

        {rules.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white">
                <thead>
                  <tr>
                    {TABLE_COLUMNS.map((label) => (
                      <th
                        key={label}
                        className="py-2 text-white text-sm font-medium px-4 border-b border-primary bg-primary text-left whitespace-nowrap"
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rules.map((rule) => (
                    <tr key={rule._id}>
                      <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap font-medium">
                        {rule.step}
                      </td>
                      <td className="text-xs py-2 px-4 border-b border-black/20">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${followupRuleStatusTone(rule.isEnabled)}`}
                        >
                          {rule.isEnabled ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap">
                        {formatFollowupRuleDelay(rule.delayValue, rule.delayUnit)}
                      </td>
                      <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap font-mono">
                        {rule.templateKey}
                      </td>
                      <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap">
                        {formatConcernOverrideCount(rule.concernTemplateOverrides)}
                      </td>
                      <td className="text-xs py-2 px-4 border-b border-black/20 whitespace-nowrap">
                        {formatFollowupRuleDate(rule.updatedAt)}
                      </td>
                      <td className="py-2 px-4 pb-[9px] text-nowrap border-b border-black/20 flex justify-start items-center">
                        <button
                          type="button"
                          onClick={() => handleEdit(rule)}
                          className="text-blue-500 mr-1 hover:bg-blue-200 p-1 rounded-md"
                        >
                          <FaEdit size={18} title="Edit" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center mt-4">
              <button
                type="button"
                disabled={pagination.currentPage <= 1 || loading}
                onClick={debounce(
                  () =>
                    updateFilters({
                      page: Math.max(1, pagination.currentPage - 1),
                    }),
                  100
                )}
                className="border border-black text-black rounded-md px-4 py-1 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-xs">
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
                disabled={
                  pagination.currentPage >= pagination.totalPages || loading
                }
                onClick={debounce(
                  () =>
                    updateFilters({
                      page: Math.min(
                        pagination.totalPages,
                        pagination.currentPage + 1
                      ),
                    }),
                  100
                )}
                className="border border-black hover:bg-primary hover:text-white text-black rounded-md px-4 py-1 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>

      <FollowupRuleEditModal
        open={modalOpen}
        rule={selectedRule}
        existingRules={rules}
        availableSteps={[...FOLLOWUP_STEPS]}
        onClose={handleCloseModal}
        onSuccess={handleRuleSaved}
      />
    </>
  );
};

export default FollowupRules;
