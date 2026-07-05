"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Fetch } from "@/hooks/apiUtils";
import { formatRelativeTime } from "@/utils/formatRelativeTime";
import Loader from "@/components/common/Loader";

const SECURITY_BASE = "admin/security";

type LoginActivity = {
  event: string;
  status: string;
  method: string;
  browser: string;
  operatingSystem: string;
  ipAddress: string;
  createdAt: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

const methodLabels: Record<string, string> = {
  password: "Password",
  totp: "Authenticator",
  backup_code: "Backup Code",
};

const eventLabels: Record<string, string> = {
  login: "Login",
  "2fa_login": "2FA Login",
  backup_code_login: "Backup Code Login",
  logout: "Logout",
};

const defaultPagination: Pagination = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

const isSuccess = (status: string) => status === "success";

const getPageNumbers = (current: number, total: number): number[] => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = new Set<number>([1, total, current]);
  for (let i = current - 1; i <= current + 1; i += 1) {
    if (i > 1 && i < total) pages.add(i);
  }

  return Array.from(pages).sort((a, b) => a - b);
};

const LoginActivitySection = () => {
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [eventFilter, setEventFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [activities, setActivities] = useState<LoginActivity[]>([]);
  const [pagination, setPagination] = useState<Pagination>(defaultPagination);

  const loadActivities = useCallback(async () => {
    setLoading(true);
    try {
      const response: any = await Fetch(`${SECURITY_BASE}/login-activity`, {
        page,
        limit,
        status: statusFilter,
        event: eventFilter,
        search,
      });

      if (response?.success) {
        setActivities(response.data?.activities ?? []);
        setPagination(response.data?.pagination ?? defaultPagination);
      }
    } catch {
      setActivities([]);
      setPagination(defaultPagination);
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, eventFilter, search]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      setSearch((prev) => {
        if (prev !== trimmed) {
          setPage(1);
        }
        return trimmed;
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleEventFilterChange = (value: string) => {
    setEventFilter(value);
    setPage(1);
  };

  const rangeStart =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const rangeEnd = Math.min(
    pagination.page * pagination.limit,
    pagination.total,
  );

  const pageNumbers = useMemo(
    () => getPageNumbers(pagination.page, pagination.totalPages),
    [pagination.page, pagination.totalPages],
  );

  return (
    <section className="border border-gray-200 rounded-lg p-6">
      <h2 className="text-lg font-medium mb-4">Login Activity</h2>

      <div className="flex flex-col gap-3 mb-4 sm:flex-row sm:flex-wrap sm:items-center">
        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search device, browser, or IP..."
          className="w-full sm:flex-1 sm:min-w-[200px] p-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-primary"
        />
        <select
          value={statusFilter}
          onChange={(e) => handleStatusFilterChange(e.target.value)}
          className="w-full sm:w-auto p-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-primary"
        >
          <option value="">All Statuses</option>
          <option value="success">Success</option>
          <option value="failed">Failed</option>
        </select>
        <select
          value={eventFilter}
          onChange={(e) => handleEventFilterChange(e.target.value)}
          className="w-full sm:w-auto p-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-primary"
        >
          <option value="">All Events</option>
          <option value="login">Login</option>
          <option value="2fa_login">2FA Login</option>
          <option value="backup_code_login">Backup Code Login</option>
          <option value="logout">Logout</option>
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : activities.length === 0 ? (
        <p className="text-sm text-gray-500">No login activity found.</p>
      ) : (
        <div className="overflow-x-auto -mx-6 px-6">
          <table className="min-w-full text-sm text-left">
            <thead>
              <tr className="border-b border-gray-200 text-gray-600">
                <th className="py-3 pr-4 font-medium whitespace-nowrap">Time</th>
                <th className="py-3 pr-4 font-medium whitespace-nowrap">Event</th>
                <th className="py-3 pr-4 font-medium whitespace-nowrap">Method</th>
                <th className="py-3 pr-4 font-medium whitespace-nowrap">Device</th>
                <th className="py-3 pr-4 font-medium whitespace-nowrap">
                  IP Address
                </th>
                <th className="py-3 font-medium whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody>
              {activities.map((activity, index) => {
                const exactTime = new Date(activity.createdAt).toLocaleString();
                const device = [activity.browser, activity.operatingSystem]
                  .filter(Boolean)
                  .join(" • ");

                return (
                  <tr
                    key={`${activity.createdAt}-${index}`}
                    className="border-b border-gray-100 last:border-0"
                  >
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span title={exactTime} className="cursor-default">
                        {formatRelativeTime(activity.createdAt)}
                      </span>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700">
                        {eventLabels[activity.event] ?? activity.event}
                      </span>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap text-gray-700">
                      {methodLabels[activity.method] ?? activity.method}
                    </td>
                    <td className="py-3 pr-4 text-gray-700 min-w-[140px]">
                      {device || "Unknown"}
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap text-gray-700 font-mono text-xs">
                      {activity.ipAddress}
                    </td>
                    <td className="py-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          isSuccess(activity.status)
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {isSuccess(activity.status) ? "Success" : "Failed"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {!loading && pagination.total > 0 && (
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-600">
            Showing {rangeStart} to {rangeEnd} of {pagination.total} entries
          </p>
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setPage((p) => p - 1)}
              disabled={!pagination.hasPrevPage}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {pageNumbers.map((pageNum, idx) => {
              const prev = pageNumbers[idx - 1];
              const showEllipsis = prev !== undefined && pageNum - prev > 1;

              return (
                <span key={pageNum} className="flex items-center gap-1">
                  {showEllipsis && (
                    <span className="px-1 text-gray-400">…</span>
                  )}
                  <button
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={`min-w-[2rem] px-2 py-1.5 text-sm border rounded ${
                      pageNum === pagination.page
                        ? "border-primary bg-primary text-white"
                        : "border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                </span>
              );
            })}
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              disabled={!pagination.hasNextPage}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default LoginActivitySection;
