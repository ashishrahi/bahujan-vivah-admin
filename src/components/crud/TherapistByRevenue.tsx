import { useState, useEffect, useCallback } from "react";
import { Fetch } from "@/hooks/apiUtils";
import { format12Hour, formatDate } from "@/hooks/general";
import { toast } from "react-toastify";
import { useRef } from "react";
import { handleApiError } from "@/utilities/errorHandler";

interface Therapist {
  id: string;
  firstName: string;
  lastName: string;
}

interface Session {
  id: string;
  username: string;
  category: string;
  amount: string;
  date: string;
  sessionId: string;
}

const TherapistByRevenue = () => {
  const startYear = 2024;
  const endYear = new Date().getFullYear() + 10; // Optionally set the end year

  // Generate an array of years
  const years = [];
  for (let year = startYear; year <= endYear; year++) {
    years.push(year);
  }
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Handle year change
  const handleYearChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedYear(parseInt(event.target.value));
  };

  const [monthlyEarnings, setMonthlyEarnings] = useState([]);
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [therapistData, setTherapistData] = useState<any>({});
  const [selectedTherapistId, setSelectedTherapistId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("upcoming");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [sessions, setSession] = useState<any>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<any>(null);
  const loadingRef = useRef(false);
  const [searchTerm, setSearchTerm] = useState("");
  const itemsPerPage = 10;

  const fetchTherapists = useCallback(async (pageNumber = 1) => {
    if (loadingRef.current) return;

    loadingRef.current = true;
    setLoading(true);
    try {
      const response: any = await Fetch(
        `public/therapist-list?page=${pageNumber}&limit=10`
      );
      console.log("response", response);
      const newData =
        response?.data ||
        response?.data?.result ||
        [];

      setTherapists((prev: any) => {
        const map = new Map();

        [...prev, ...newData].forEach((item) => {
          map.set(item._id, item); // unique by _id
        });

        return Array.from(map.values());
      });

      if (newData.length < 10) {
        setHasMore(false);
      }
    } catch (error) {
      handleApiError(error);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setPage(1);
    setHasMore(true);
    fetchTherapists(1);
  }, [fetchTherapists]);

  useEffect(() => {
    const handleClickOutside = (event: any) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const fetchSessions = useCallback(async () => {
    try {
      if (selectedTherapistId) {
        setSession([]);
        let url = `auth/therapist/dashboard/${selectedTherapistId}`;
        if (selectedYear) url = url + `?year=${selectedYear}`;
        const response: any = await Fetch(url);
        const resp = [
          {
            id: 1,
            title: "Upcoming Session",
            count: response?.upcomingSessionCount,
          },
          {
            id: 2,
            title: "Completed Session",
            count: response?.completedSessionCount,
          },
          {
            id: 3,
            division: true,
            count: "₹ " + response?.currentMonthEarnings?.amount_INR,
            usdCount: "$ " + response?.currentMonthEarnings?.amount_USD,
            title: "This month Earning",
          },
          {
            id: 4,
            division: true,
            count: "₹ " + response?.amount?.amount_INR,
            usdCount: "$ " + response?.amount?.amount_USD,
            title: "Overall Earning",
          },
        ];
        setMonthlyEarnings(response?.monthlyEarnings);
        setSession(resp);
      }
    } catch (error: any) {
      handleApiError(error);
    }
  }, [selectedTherapistId, selectedYear]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Fetch data for the selected therapist based on active tab
  useEffect(() => {
    if (selectedTherapistId) {
      const fetchTherapistData = async () => {
        try {
          setTherapistData({});
          setTotalPages(1);
          const response: any = await Fetch(
            `admin/therapist-sessions/${selectedTherapistId}?status=${activeTab}&page=${currentPage}&limit=${itemsPerPage}`
          );
          setTherapistData(response);
          setTotalPages(response.pagination.totalPages);
        } catch (error) {
          handleApiError(error);
        }
      };
      if (activeTab !== "earning") fetchTherapistData();
    }
  }, [selectedTherapistId, activeTab, currentPage]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setCurrentPage(1); // Reset to page 1 when switching tabs
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
    }
  };

  const handleCompletedMark = async (id: any) => {
    try {
      let url;
      if (activeTab === "completed")
        url = `/admin/session_completed/${id}?status=missed`;
      else url = `/admin/session_completed/${id}?status=completed`;
      const response: any = await Fetch(url);
      if (response?.data && response?.success) {
        if (activeTab === "completed") handleTabChange("missed");
        else handleTabChange("completed");
        fetchSessions();
      } else toast.info("Failed to mark session completed");
    } catch (error) { 
      handleApiError(error);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-3 mb-4" ref={dropdownRef}>
        <label className="font-bold">Select Therapist:</label>

        {/* ✅ CLICKABLE SELECT BOX */}
        <div
          onClick={() => {
            setIsOpen(!isOpen)
            setSearchTerm("");
          }}
          className="p-2 border rounded bg-gray-50 cursor-pointer"
        >
          {(() => {
            const selected = therapists.find(
              (t: any) => String(t._id) === String(selectedTherapistId)
            );

            return selected
              ? `${selected.firstName} ${selected.lastName}`
              : "Select Therapist";
          })()}
        </div>

        {/* ✅ DROPDOWN */}
        {isOpen && (
          <div className="border rounded-lg mt-1">

            {/* 🔍 SEARCH INPUT */}
            <input
              type="text"
              placeholder="Search therapist..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-2 border-b outline-none"
            />

            {/* 📜 LIST */}
            <div
              className="max-h-40 overflow-y-auto"
              onScroll={(e: any) => {
                const target = e.currentTarget;

                const bottom =
                  target.scrollHeight - target.scrollTop <=
                  target.clientHeight + 5;

                if (bottom && hasMore && !loading) {
                  setPage((prevPage) => {
                    const nextPage = prevPage + 1;
                    fetchTherapists(nextPage);
                    return nextPage;
                  });
                }
              }}
            >
              {therapists
                .filter((t: any) =>
                  `${t.firstName} ${t.lastName}`
                    .toLowerCase()
                    .includes(searchTerm.toLowerCase())
                )
                .map((therapist: any) => (
                  <div
                    key={therapist._id}
                    className={`p-2 cursor-pointer hover:bg-gray-100 ${String(selectedTherapistId) === String(therapist._id)
                      ? "bg-gray-200"
                      : ""
                      }`}
                    onClick={() => {
                      setSelectedTherapistId(therapist._id);
                      setIsOpen(false);
                    }}
                  >
                    {therapist.firstName} {therapist.lastName}
                  </div>
                ))}

              {loading && <div className="p-2 text-center">Loading...</div>}

              {!hasMore && (
                <div className="p-2 text-center text-xs text-gray-400">
                  No more therapists
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-4 gap-3">
        {therapistData?.revenue &&
          therapistData?.revenue.length > 0 &&
          therapistData?.revenue.map((session: any) => {
            return (
              <div key={session?.id}>
                <div className="flex flex-col justify-center items-center gap-3 p-8 bg-white shadow-lg rounded-xl w-full">
                  <h2 className="text-xl capitalize font-bold text-nowrap">
                    {session?.title}
                  </h2>
                  <p className="text-2xl font-medium">{session?.count}</p>
                </div>
              </div>
            );
          })}
      </div>

      {sessions && sessions.length > 0 ? (
        <div className="grid grid-cols-4 gap-5 my-5">
          {sessions.map((session: any) => {
            return (
              <div key={session?.id}>
                <div className="flex flex-col justify-center items-center gap-3 p-8 bg-white shadow-lg rounded-xl w-full">
                  <h2 className="text-center capitalize font-bold">
                    {session?.title}
                  </h2>
                  <p className="text-lg font-medium">{session?.count}</p>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-center w-full mx-auto pb-5">No Data available.</p>
      )}

      {/* Tab Navigation */}
      <div className="flex gap-4 mb-6">
        {["upcoming", "completed", "rescheduled", "missed", "cancelled"].map(
          (tab) => (
            <button
              key={tab}
              className={`p-2 border-b-2 ${activeTab === tab ? "border-primary" : "border-transparent"
                }`}
              onClick={() => handleTabChange(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          )
        )}
        <button
          className={`p-2 border-b-2 ${activeTab === "earning" ? "border-primary" : "border-transparent"
            }`}
          onClick={() => handleTabChange("earning")}
        >
          Earnings
        </button>
      </div>

      {activeTab === "earning" && monthlyEarnings.length > 0 && (
        <div>
          <div className="mb-5">
            <select
              name="year"
              id="year"
              value={selectedYear} // Set the value to the selectedYear state
              onChange={handleYearChange} // Update the state on selection change
              className="block w-full max-w-xs p-2 mt-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="" disabled selected>
                Select Year
              </option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
          <table className="min-w-full text-left text-sm bg-white border border-gray-200">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b">Month</th>
                <th className="py-2 px-4 border-b">Total Session Count</th>
                <th className="py-2 px-4 border-b">Amount in INR</th>
                <th className="py-2 px-4 border-b">Amount in USD</th>
              </tr>
            </thead>
            <tbody className="text-xs text-left">
              {monthlyEarnings.map((month: any) => (
                <tr key={month?.month}>
                  <td className="py-2 px-4 border-b">{month?.monthName}</td>
                  <td className="py-2 px-4 border-b">
                    {month?.sessionCount ?? 0}
                  </td>
                  <td className="py-2 text-nowrap px-4 border-b">
                    ₹ {month?.amount_INR ?? 0} /-
                  </td>
                  <td className="py-2 text-nowrap px-4 border-b">
                    $ {month?.amount_USD ?? 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Session Data Table */}
      {activeTab !== "earning" &&
        therapistData?.sessions &&
        therapistData?.sessions.length > 0 ? (
        <div>
          <table className="min-w-full text-left text-sm bg-white border border-gray-200">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b">User Name</th>
                <th className="py-2 px-4 border-b">Category</th>
                {/* <th className="py-2 px-4 border-b">Amount</th> */}
                <th className="py-2 px-4 border-b">Session Date</th>
                <th className="py-2 px-4 border-b">Session Time</th>
                <th className="py-2 px-4 border-b">Booking Date</th>
                {(activeTab === "missed" || activeTab === "completed") && (
                  <th className="py-2 px-4 border-b">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="text-xs text-left">
              {therapistData?.sessions.map((session: any) => (
                <tr key={session.id}>
                  <td className="py-2 px-4 border-b">{session?.userName}</td>
                  <td className="py-2 px-4 border-b">{session.category}</td>
                  {/* <td className="py-2 px-4 border-b">
                    {session.amount_INR > 0
                      ? "₹ " + session?.amount_INR
                      : "$ " + session?.amount_USD}
                  </td> */}
                  <td className="py-2 text-nowrap px-4 border-b">
                    {formatDate(session.start_time)}
                  </td>
                  <td className="py-2 text-nowrap px-4 border-b">
                    {format12Hour(session.start_time)}
                  </td>
                  <td className="py-2 text-nowrap px-4 border-b">
                    {formatDate(session.createdAt)}
                  </td>
                  {(activeTab === "missed" || activeTab === "completed") && (
                    <td
                      onClick={() => handleCompletedMark(session?._id)}
                      className="text-center h-fit cursor-pointer px-4 bg-primary text-white rounded-md"
                    >
                      {activeTab === "completed" ? "Missed" : "Completed"}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination Controls */}
          <div className="flex justify-between mt-4">
            <button
              onClick={handlePreviousPage}
              disabled={currentPage === 1}
              className={`py-2 px-4 border ${currentPage === 1 ? "bg-gray-300" : "bg-white"
                }`}
            >
              Previous
            </button>
            <span className="py-2 px-4">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={handleNextPage}
              disabled={currentPage === totalPages}
              className={`py-2 px-4 border ${currentPage === totalPages ? "bg-gray-300" : "bg-white"
                }`}
            >
              Next
            </button>
          </div>
        </div>
      ) : (
        <>
          {activeTab !== "earning" && (
            <p className="text-center">No sessions available.</p>
          )}
        </>
      )}
    </div>
  );
};

export default TherapistByRevenue;
