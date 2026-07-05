import { useState, useEffect } from "react";
import { Fetch, Put } from "@/hooks/apiUtils";
import { format12Hour, formatDate, formatTime } from "@/hooks/general";
import { toast } from "react-toastify";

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

const UserByRevenue = (props: any) => {
  const data = props.data;
  const userId = data?._id;
  const [therapistData, setTherapistData] = useState<any>({});
  const [activeTab, setActiveTab] = useState<string>("upcoming");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  const itemsPerPage = 10;

  // Fetch data for the selected therapist based on active tab
  useEffect(() => {
    if (userId) {
      const fetchTherapistData = async () => {
        try {
          setTherapistData({});
          setTotalPages(1);
          const response: any = await Fetch(
            `admin/user-sessions/${userId}?status=${activeTab}&page=${currentPage}&limit=${itemsPerPage}`
          );

          
          const sessionsData =
            response?.sessions ??
            response?.data ??
            [];

          setTherapistData({
            sessions: sessionsData,
          });
          setTotalPages(response?.pagination?.totalPages || 1);
        } catch (error) {
          console.error("Error fetching therapist data:", error);
        }
      };
      if (activeTab === "packages") return;
      fetchTherapistData();
    }
  }, [userId, activeTab, currentPage]);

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
      else if (activeTab === "missed")
        url = `/admin/session_completed/${id}?status=completed`;
      else if (activeTab === "packages")
        url = `/admin/mark-course-expired/${id}`;
      else url = `/admin/cancel-session/${id}`;
      if (activeTab === "packages") {
        const data = { "": null };
        const response: any = await Put(url, data);
        if (response?.data && response?.success) {
          handlePackages();
          return handleTabChange("packages");
        }
      }

      const response: any = await Fetch(url);
      if (response?.data && response?.success) {
        if (activeTab === "completed") handleTabChange("missed");
        else if (activeTab === "missed") handleTabChange("completed");
        else handleTabChange("cancelled");
      } else toast.info("Failed to mark session completed");
    } catch (error) { }
  };

  const handlePackages = async () => {
    try {
      if (!userId) return toast.error("User not found");
      setTotalPages(1);
      setCurrentPage(1);
      setTherapistData({});
      setActiveTab("packages");
      const response: any = await Fetch(
        `auth/user/enrolled-course/list?userId=${userId}`
      );
      setTherapistData({ sessions: response?.result, type: "Packages" });
      setTotalPages(response?.pagination?.totalPages);
    } catch (error) { }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold pb-3">User Details:</h2>
      <div className="grid grid-cols-4 gap-4 pb-5 mb-5 border-b-2 border-primary">
        <div className="text-sm">
          <span className="font-bold text-base capitalize">
            Name: <br />
          </span>{" "}
          {data?.firstName} {data?.lastName}
        </div>
        <div className="text-sm">
          <span className="font-bold text-base capitalize">
            Email:
            <br />
          </span>{" "}
          {data?.email}
        </div>
        <div className="text-sm">
          <span className="font-bold text-base capitalize">
            Mobile: <br />
          </span>{" "}
          {data?.mobile}
        </div>
        <div className="text-sm">
          <span className="font-bold text-base capitalize">
            Country: <br />
          </span>{" "}
          {data?.country}
        </div>
        <div className="text-sm">
          <span className="font-bold text-base capitalize">
            State: <br />
          </span>{" "}
          {data?.state}
        </div>
        <div className="text-sm">
          <span className="font-bold text-base capitalize">
            City: <br />
          </span>{" "}
          {data?.city}
        </div>
        <div className="text-sm">
          <span className="font-bold text-base capitalize">
            Gender: <br />
          </span>{" "}
          {data?.gender}
        </div>
        <div className="text-sm">
          <span className="font-bold text-base capitalize">
            Date of Birth: <br />
          </span>{" "}
          {new Date(data?.dateOfBirth).toLocaleDateString()}
        </div>
      </div>
      {/* Tab Navigation */}
      <h2 className="text-xl font-semibold pb-3">Session Details:</h2>
      <div className="flex gap-4 mb-6">
        {[
          "upcoming",
          "completed",
          "rescheduled",
          "missed",
          "cancelled",
          "packages",
        ].map((tab) => (
          <button
            key={tab}
            className={`p-2 border-b-2 ${activeTab === tab ? "border-primary" : "border-transparent"
              }`}
            onClick={() => {
              if (tab === "packages") handlePackages();
              else handleTabChange(tab);
            }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Session Data Table */}
      {therapistData?.sessions && therapistData?.sessions.length > 0 ? (
        <div>
          <table className="min-w-full text-left text-sm bg-white border border-gray-200">
            <thead>
              <tr>
                <th className="py-2 px-4 border-b">Therapist Name</th>
                <th className="py-2 px-4 border-b">Category</th>
                {/* <th className="py-2 px-4 border-b">Amount</th> */}
                {therapistData?.type ? (
                  <>
                    <th className="py-2 px-4 border-b">Remanining Count</th>
                  </>
                ) : (
                  <>
                    <th className="py-2 px-4 border-b">Session Date</th>
                    <th className="py-2 px-4 border-b">Session Time</th>
                  </>
                )}
                <th className="py-2 px-4 border-b">Booking Date</th>
                {activeTab !== "missed" && activeTab !== "cancelled" && (
                  <th className="py-2 px-4 border-b">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="text-xs text-left">
              {therapistData?.sessions.map((session: any) => (
                <tr key={session.id}>
                  <td className="py-2 px-4 border-b">
                    {session?.therapistName}
                  </td>
                  <td className="py-2 px-4 border-b">{session.category}</td>
                  {/* <td className="py-2 px-4 border-b">
                    {session.amount_INR > 0
                      ? "₹ " + session?.amount_INR
                      : "$ " + session?.amount_USD}
                  </td> */}
                  {therapistData?.type ? (
                    <>
                      <td className="py-2 text-nowrap px-4 border-b">
                        {session.remainingSessions}
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="py-2 text-nowrap px-4 border-b">
                        {formatDate(session.start_time)}
                      </td>
                      <td className="py-2 text-nowrap px-4 border-b">
                        {format12Hour(session.start_time)}
                      </td>
                    </>
                  )}
                  <td className="py-2 text-nowrap px-4 border-b">
                    {formatDate(session.createdAt ?? session.enrollmentDate)}
                  </td>
                  {activeTab !== "cancelled" && (
                    <td className="py-1 text-nowrap px-1 border-b">
                      <button
                        onClick={() => handleCompletedMark(session?._id)}
                        className={`text-center h-full w-full py-2  px-4 bg-primary text-white rounded-md ${activeTab === "packages" &&
                          session.remainingSessions === 0
                          ? "cursor-not-allowed opacity-25"
                          : "cursor-pointer"
                          } `}
                        disabled={
                          activeTab === "packages" &&
                            session.remainingSessions === 0
                            ? true
                            : false
                        }
                      >
                        {activeTab === "upcoming" || activeTab === "rescheduled"
                          ? "Cancelled"
                          : activeTab === "completed"
                            ? "Missed"
                            : activeTab === "packages"
                              ? "Expire"
                              : "Completed"}
                      </button>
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
        <p className="text-center">No sessions available.</p>
      )}
    </div>
  );
};

export default UserByRevenue;
