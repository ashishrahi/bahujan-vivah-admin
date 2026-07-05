import React from "react";
import { FormType } from "../types/action";
import TableDateRangeFilter from "./common/TableDateRangeFilter";
import { formatDate } from "@/hooks/general";

type UserType = {
  _id: string;
  name?: string;
  firstName?: string;
  email: string;
  mobile?: string;
  createdAt?: string;
  registrationDate?: string | null;
  purchaseCount?: number | null;
  lastPurchaseDate?: string | null;
  lastSessionDate?: string | null;
  sessionCount?: number | null;
  therapistName?: string | null;
  sessionStatus?: string | null;
  packageName?: string | null;
  expiryDate?: string | null;
  remainingDays?: number | null;
};

type TriggerColumn = { key: keyof UserType | string; label: string };

const TRIGGER_COLUMNS: Record<string, TriggerColumn[]> = {
  REGISTERED_NO_PURCHASE_DAYS: [
    { key: "registrationDate", label: "Registration Date" },
    { key: "purchaseCount", label: "Purchase Count" },
    { key: "lastPurchaseDate", label: "Last Purchase Date" },
  ],
  AFTER_SESSION_DAYS: [
    { key: "lastSessionDate", label: "Last Session Date" },
    { key: "sessionCount", label: "Session Count" },
    { key: "therapistName", label: "Therapist Name" },
    { key: "sessionStatus", label: "Session Status" },
  ],
  SESSION_COUNT: [
    { key: "sessionCount", label: "Session Count" },
    { key: "lastSessionDate", label: "Last Session Date" },
  ],
  RENEWAL: [
    { key: "packageName", label: "Package Name" },
    { key: "expiryDate", label: "Expiry Date" },
    { key: "remainingDays", label: "Remaining Days" },
  ],
};

const DATE_COLUMN_KEYS = new Set([
  "registrationDate",
  "lastPurchaseDate",
  "lastSessionDate",
  "expiryDate",
]);

function formatTriggerCellValue(key: string, user: UserType): string {
  if (key === "registrationDate") {
    const value = user.registrationDate ?? user.createdAt;
    return value ? formatDate(value) : "-";
  }

  const value = (user as Record<string, unknown>)[key];

  if (value === null || value === undefined || value === "") {
    return "-";
  }

  if (DATE_COLUMN_KEYS.has(key)) {
    return formatDate(value);
  }

  if (key === "remainingDays" || key === "purchaseCount" || key === "sessionCount") {
    return String(value);
  }

  return String(value);
}

type Props = {
  form: FormType;
  setForm: React.Dispatch<React.SetStateAction<FormType>>;
  users: UserType[];

  userSearch: string;
  setUserSearch: (val: string) => void;
  userStartDate: string;
  userEndDate: string;
  onUserStartDateChange: (value: string) => void;
  onUserEndDateChange: (value: string) => void;
  userPagination: any;
  handleNextUsers: () => void;
  handlePrevUsers: () => void;
};

const TargetUserSection: React.FC<Props> = ({
  form,
  setForm,
  users,
  userSearch,
  setUserSearch,
  userStartDate,
  userEndDate,
  onUserStartDateChange,
  onUserEndDateChange,
  userPagination,
  handleNextUsers,
  handlePrevUsers,
}) => {

  const selectedUsers = form.targetUsers || [];
  const triggerColumns = TRIGGER_COLUMNS[form.triggerType] || [];

  // ✅ CURRENT PAGE SELECT
  const isAllSelected =
    users.length > 0 &&
    users.every((u) => selectedUsers.includes(u._id));

  // ✅ TOGGLE CURRENT PAGE
  const toggleSelectAll = () => {
    setForm((prev) => {
      const prevUsers = prev.targetUsers || [];

      if (isAllSelected) {
        return {
          ...prev,
          targetUsers: prevUsers.filter(
            (id) => !users.some((u) => u._id === id)
          ),
        };
      } else {
        return {
          ...prev,
          targetUsers: Array.from(
            new Set([
              ...prevUsers,
              ...users.map((u) => u._id),
            ])
          ),
        };
      }
    });
  };

  const selectAllUsersGlobal = () => {
    setForm((prev) => ({
      ...prev,
      targetUsers: Array.from(
        new Set([
          ...(prev.targetUsers || []),
          ...users.map((u) => u._id), 
        ])
      ),
    }));
  };

  const resetSelection = () => {
    setForm((prev) => ({
      ...prev,
      targetUsers: [],
    }));
  };

  return (
    <div className="col-span-2 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">

      {/* HEADER */}
      <div className="mb-5 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Target Users
          </h2>
          <p className="text-sm text-gray-500">
            Define who will receive this automation
          </p>
        </div>

        {form.targetType === "SELECTED" && (
          <div className="flex items-center gap-2">

            {/* COUNT */}
            <span className="text-xs bg-[#FFF4E5] text-[#FFA500] px-3 py-1 rounded-full font-medium">
              {selectedUsers.length} selected
            </span>

            <button
              type="button"
              onClick={selectAllUsersGlobal}
              className="text-xs px-3 py-1 border rounded text-[#FFA500] border-[#FFA500]"
            >
              Select All
            </button>

            <button
              type="button"
              onClick={resetSelection}
              className="text-xs px-3 py-1 border rounded text-red-500 border-red-300"
            >
              Reset
            </button>

          </div>
        )}
      </div>

      {/* SEGMENT CONTROL */}
      <div className="flex bg-gray-100 rounded-lg p-1 mb-4 w-fit">
        {["ALL", "SELECTED"].map((type) => {
          const active = form.targetType === type;

          return (
            <button
              key={type}
              type="button"
              onClick={() =>
                setForm((prev) => ({
                  ...prev,
                  targetType: type as "ALL" | "SELECTED",
                  targetUsers: prev.targetUsers || [],
                }))
              }
              className={`px-4 py-1.5 text-sm rounded-md transition
                ${
                  active
                    ? "bg-white shadow text-[#FFA500] font-medium"
                    : "text-gray-600"
                }
              `}
            >
              {type === "ALL" ? "All Users" : "Selected Users"}
            </button>
          );
        })}
      </div>

      {/* USER TABLE */}
      {form.targetType === "SELECTED" && (
        <div className="border border-gray-200 rounded-xl overflow-hidden">

          {/* DATE FILTER */}
          <div className="p-3 border-b bg-gray-50 flex justify-end">
            <TableDateRangeFilter
              startDate={userStartDate}
              endDate={userEndDate}
              onStartDateChange={onUserStartDateChange}
              onEndDateChange={onUserEndDateChange}
            />
          </div>

          {/* SEARCH */}
          <div className="p-3 border-b bg-gray-50">
            <input
              type="text"
              placeholder="Search by name, email, phone..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-[#FFA500]"
            />
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">

              <thead className="bg-gray-50">
                <tr className="text-left text-gray-500 text-xs uppercase">
                  <th className="px-4 py-2">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="px-4 py-2">Name</th>
                  <th className="px-4 py-2">Email</th>
                  <th className="px-4 py-2">Phone</th>
                  {triggerColumns.map((col) => (
                    <th key={col.key} className="px-4 py-2">
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {users.map((user) => {
                  const isSelected = selectedUsers.includes(user._id);

                  return (
                    <tr
                      key={user._id}
                      className={`border-t transition
                        ${
                          isSelected
                            ? "bg-[#FFF4E5]"
                            : "hover:bg-gray-50"
                        }
                      `}
                    >
                      <td className="px-4 py-2">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {
                            setForm((prev) => {
                              const prevUsers = prev.targetUsers || [];
                              const exists = prevUsers.includes(user._id);

                              return {
                                ...prev,
                                targetUsers: exists
                                  ? prevUsers.filter((id) => id !== user._id)
                                  : [...prevUsers, user._id],
                              };
                            });
                          }}
                          className="accent-[#FFA500]"
                        />
                      </td>

                      <td className="px-4 py-2 font-medium">
                        {user.name || user.firstName || "No Name"}
                      </td>

                      <td className="px-4 py-2 text-gray-500">
                        {user.email}
                      </td>

                      <td className="px-4 py-2 text-gray-500">
                        {user.mobile || "-"}
                      </td>

                      {triggerColumns.map((col) => (
                        <td
                          key={col.key}
                          className="px-4 py-2 text-gray-500"
                        >
                          {formatTriggerCellValue(col.key, user)}
                        </td>
                      ))}

                      <td className="px-4 py-2 text-right">
                        {isSelected && (
                          <span className="text-xs text-[#FFA500] font-medium">
                            Selected
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="flex justify-between items-center px-4 py-3 bg-gray-50 text-sm">
            <span>
              Page {userPagination?.currentPage || 1} of{" "}
              {userPagination?.totalPages || 1}
            </span>

            <div className="flex gap-2">
              <button
                type="button" // Prevent form submit (pagination button)
                disabled={!userPagination || userPagination.currentPage === 1}
                onClick={handlePrevUsers}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Prev
              </button>

              <button
                type="button" // Prevent form submit (pagination button)
                disabled={
                  !userPagination ||
                  userPagination.currentPage === userPagination.totalPages
                }
                onClick={handleNextUsers}
                className="px-3 py-1 border rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>

        </div>
      )}
    </div>
  );
};

export default TargetUserSection;