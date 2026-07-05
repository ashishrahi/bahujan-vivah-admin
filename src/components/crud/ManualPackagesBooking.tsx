import { toast } from "react-toastify";
import { Fetch, Post } from "@/hooks/apiUtils";
import AllowTransaction from "./AllowTransaction";
import { useCallback, useEffect, useRef, useState } from "react";

interface Therapist {
  id: string;
  firstName: string;
  lastName: string;
}

const ManualPackagesBooking = (props: any) => {
  const data = props.data;
  const userId = data?._id;
  const [loading, setLoading] = useState<boolean>(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [transactionData, setTransactionData] = useState({
    isNew: false,
    amount_INR: 0,
    amount_USD: 100,
  });
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [therapistsLoading, setTherapistsLoading] = useState(false);
  const [isTherapistOpen, setIsTherapistOpen] = useState(false);
  const therapistDropdownRef = useRef<HTMLDivElement>(null);
  const loadingRef = useRef(false);
  const [selectedTherapistId, setSelectedTherapistId] = useState<string>("");
  const [selectedSpecializationId, setSelectedSpecializationId] =
    useState<string>("");

  const handleBooking = async () => {
    if (!selectedTherapistId) return toast.warn("Please select a therapist!");
    if (!selectedSpecializationId)
      return toast.warn("Please select a package!");

    let data = {
      userId: userId,
      therapistId: selectedTherapistId,
      courseId: selectedSpecializationId,
    };
    if (transactionData?.isNew) {
      if (transactionData?.amount_INR > 0 && transactionData?.amount_USD > 0)
        return toast.warn("You can only pay wheather in INR or USD amount");
      data = { ...data, ...transactionData };
    }
    try {
      const response: any = await Post(
        "admin/course-enroll/manually-enroll",
        data
      );
      if (response.success) toast.success("Package alloted successfully!");
      else toast.error("Failed to book appointment!");
    } catch (error) {
      console.log("Something went wrong!", error);
      toast.error("Failed to book appointment!");
    } finally {
      setLoading(false);
      setSelectedTherapistId("");
      setSelectedSpecializationId("");
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      setCategories([]);
      const resp: any = await Fetch(
        `admin/course/get-list/${selectedTherapistId}`
      );
      console.log(resp);
      if (resp.success) setCategories(resp?.data?.course);
    };
    if (selectedTherapistId) fetchCategories();
  }, [selectedTherapistId]);

  const fetchTherapists = useCallback(async (pageNumber = 1) => {
    if (loadingRef.current) return;

    loadingRef.current = true;
    setTherapistsLoading(true);
    try {
      const response: any = await Fetch(
        `public/therapist-list?page=${pageNumber}&limit=10`
      );
      const newData =
        response?.data || response?.data?.result || [];

      setTherapists((prev: any) => {
        const map = new Map();
        [...prev, ...newData].forEach((item) => {
          map.set(item._id, item);
        });
        return Array.from(map.values());
      });

      if (newData.length < 10) {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error fetching therapists:", error);
    } finally {
      loadingRef.current = false;
      setTherapistsLoading(false);
    }
  }, []);

  useEffect(() => {
    setPage(1);
    setHasMore(true);
    setTherapists([]);
    fetchTherapists(1);
  }, [fetchTherapists]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        therapistDropdownRef.current &&
        !therapistDropdownRef.current.contains(event.target as Node)
      ) {
        setIsTherapistOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div>
      <h2 className="text-3xl font-semibold pb-8">Manual Booking:</h2>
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
      <div className="flex flex-col gap-3 mb-4" ref={therapistDropdownRef}>
        <label htmlFor="therapist-select" className="font-bold">
          Select Therapist:
        </label>
        <div
          id="therapist-select"
          role="button"
          tabIndex={0}
          onClick={() => setIsTherapistOpen(!isTherapistOpen)}
          className="p-2 border border-gray-300 rounded-lg outline-none cursor-pointer bg-white"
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
        {isTherapistOpen && (
          <div className="border border-gray-300 rounded-lg mt-1">
            <div
              className="max-h-40 overflow-y-auto"
              onScroll={(e) => {
                const target = e.currentTarget;
                const bottom =
                  target.scrollHeight - target.scrollTop <=
                  target.clientHeight + 5;

                if (bottom && hasMore && !therapistsLoading) {
                  setPage((prevPage) => {
                    const nextPage = prevPage + 1;
                    fetchTherapists(nextPage);
                    return nextPage;
                  });
                }
              }}
            >
              {therapists.map((therapist: any) => (
                <div
                  key={therapist._id}
                  className={`p-2 cursor-pointer hover:bg-gray-100 ${
                    String(selectedTherapistId) === String(therapist._id)
                      ? "bg-gray-200"
                      : ""
                  }`}
                  onClick={() => {
                    setSelectedTherapistId(therapist._id);
                    setIsTherapistOpen(false);
                  }}
                >
                  {therapist.firstName} {therapist.lastName}
                </div>
              ))}
              {therapistsLoading && (
                <div className="p-2 text-center text-sm opacity-50">
                  Loading...
                </div>
              )}
              {!hasMore && therapists.length > 0 && (
                <div className="p-2 text-center text-xs text-gray-400">
                  No more therapists
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-3 mb-4">
        <label htmlFor="catgeory-select" className="font-bold">
          Select Package:
        </label>
        <select
          required
          id="catgeory-select"
          value={selectedSpecializationId}
          onChange={(e) => setSelectedSpecializationId(e.target.value)}
          className="p-2 border border-gray-300 rounded-lg outline-none"
        >
          <option value="">Select Catgeory</option>
          {categories.map((cat: any) => (
            <option key={cat._id} value={cat._id}>
              {cat.specializationName} (Session Count :{cat?.sessionOffered})
            </option>
          ))}
        </select>
      </div>
      <AllowTransaction
        transactionData={transactionData}
        setTransactionData={setTransactionData}
      />
      <button
        disabled={loading}
        onClick={handleBooking}
        className={`w-full bg-orange-500 text-white p-3 rounded-lg ${
          loading ? "cursor-not-allowed" : "cursor-pointer"
        }`}
      >
        Book Appointment {loading && "..."}
      </button>
    </div>
  );
};

export default ManualPackagesBooking;
