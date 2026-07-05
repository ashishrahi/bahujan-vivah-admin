"use client";

import { toast } from "react-toastify";
import ManageSlot from "./ManageSlots";
import { Fetch, Post } from "@/hooks/apiUtils";
import { useCallback, useEffect, useState } from "react";
import { getDatesBetween, getTimeSlots } from "@/hooks/general";

const Calender = (props: any) => {
  const therapistData = props.data;
  const therapist_id = props.data.therapist_id;
  const [group, setGroup] = useState<any>({});
  const [endDate, setEndDate] = useState("");
  const [fetched, setFetched] = useState(false);
  const [loading, setLoading] = useState<any>(false);
  const [startDate, setStartDate] = useState("");
  const [slotLoading, setSlotLoading] = useState<any>("loading");
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [selectedTimes, setSelectedTimes] = useState<string[]>([]);

  const days = ["Mon", "Tue", "Wed", "Thur", "Friday", "Sat", "Sun"];
  const times = [
    "12:00 AM",
    "12:30 AM",
    "01:00 AM",
    "01:30 AM",
    "02:00 AM",
    "02:30 AM",
    "03:00 AM",
    "03:30 AM",
    "04:00 AM",
    "04:30 AM",
    "05:00 AM",
    "05:30 AM",
    "06:00 AM",
    "06:30 AM",
    "07:00 AM",
    "07:30 AM",
    "08:00 AM",
    "08:30 AM",
    "09:00 AM",
    "09:30 AM",
    "10:00 AM",
    "10:30 AM",
    "11:00 AM",
    "11:30 AM",
    "12:00 PM",
    "12:30 PM",
    "01:00 PM",
    "01:30 PM",
    "02:00 PM",
    "02:30 PM",
    "03:00 PM",
    "03:30 PM",
    "04:00 PM",
    "04:30 PM",
    "05:00 PM",
    "05:30 PM",
    "06:00 PM",
    "06:30 PM",
    "07:00 PM",
    "07:30 PM",
    "08:00 PM",
    "08:30 PM",
    "09:00 PM",
    "09:30 PM",
    "10:00 PM",
    "10:30 PM",
    "11:00 PM",
    "11:30 PM",
  ];
  const [filteredTime, setFilteredTime] = useState<any>(times);

  const removeTimeSlots = (availableSlots: any, selectedDays: any) => {
    const selectedDaysLower = selectedDays.map((day: any) => day.toLowerCase());
    const filteredSlots = availableSlots.filter((slotObj: any) => {
      const day = Object.keys(slotObj)[0];
      return selectedDaysLower.includes(day.toLowerCase());
    });
    return filteredSlots;
  };

  const fetchSlotData = useCallback(async () => {
    try {
      const { data, success }: any = await Fetch(
        `auth/user/slot/list/${therapist_id}`
      );
      if (success) {
        const groupData = groupByDate(data.timeslots);
        setGroup(groupData);
        return setSlotLoading("success");
      }
      setSlotLoading("fetched");
    } catch (error) {
      setSlotLoading("fetched");
    }
  }, [therapist_id]);

  const groupByDate = (slots: any) => {
    return slots.reduce((acc: any, slot: any) => {
      const date = new Date(slot.date).toDateString();
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(slot);
      return acc;
    }, {});
  };

  useEffect(() => {
    if (selectedDays.length > 0 && group) {
      const obj: any = [];
      Object.entries(group).map((date: any) => {
        const key = date[0].slice(0, 3);
        obj.push({ [key]: date[1].map((d: any) => d.startTime) });
      });
      const filteredSlots = removeTimeSlots(obj, selectedDays);
      if (filteredSlots.length === 0) setFilteredTime(times);
      else {
        const slots: any = Object.values(filteredSlots[0]);
        const availableTimes = times.filter((time) => !slots[0].includes(time));
        setFilteredTime(availableTimes);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDays]);

  const toggleTime = (time: string) => {
    setSelectedTimes((prevTimes) =>
      prevTimes.includes(time)
        ? prevTimes.filter((t) => t !== time)
        : [...prevTimes, time]
    );
  };

  const handleSubmit = async () => {
    if (selectedTimes.length === 0)
      return toast.warn("Please select at least one time");

    if (!startDate) return toast.warn("Please select start Date");
    if (!endDate) return toast.warn("Please select end Date");
    const data = {
      id: therapist_id,
      dates: getDatesBetween(startDate, endDate),
      timeslots: getTimeSlots(selectedTimes),
    };
    try {
      setLoading(true);
      const url = "auth/user/slot/create";
      const response: any = await Post(url, data);
      const { success, message } = response?.data;
      if (success && message) {
        setStartDate("");
        setEndDate("");
        setSelectedDays([]);
        setSelectedTimes([]);
        setFetched(true);
        toast.success(message);
      }
      fetchSlotData();
    } catch (error: any) {
      toast.error(error);
      console.log("Error: " + error);
    } finally {
      setLoading(false);
      setStartDate("");
      setEndDate("");
      setSelectedTimes([]);
    }
  };

  return (
    <>
      <h2 className="text-xl font-semibold pb-3">Therapist Details:</h2>
      <div className="grid grid-cols-4 gap-4 pb-5 mb-5 border-b-2 border-primary">
        <div className="text-sm">
          <span className="font-bold text-base capitalize">
            Name: <br />
          </span>{" "}
          {therapistData?.firstName} {therapistData?.lastName}
        </div>
        <div className="text-sm">
          <span className="font-bold text-base capitalize">
            Email:
            <br />
          </span>{" "}
          {therapistData?.email}
        </div>
        <div className="text-sm">
          <span className="font-bold text-base capitalize">
            Mobile: <br />
          </span>{" "}
          {therapistData?.mobile}
        </div>
        <div className="text-sm">
          <span className="font-bold text-base capitalize">
            Gender: <br />
          </span>{" "}
          {therapistData?.gender}
        </div>
      </div>
      <div className="flex flex-col gap-5 lg:gap-10">
        <div className="w-full">
          <div className="w-full">
            <h2 className="text-2xl font-bold">Select Date</h2>
            <p className="text-red-500 text-sm font-semibold mb-4">
              (Selected Date will be visible to users for slot booking)
            </p>
            <div className="flex w-1/2 justify-between items-center my-5 space-x-2">
              <div className="flex flex-col w-full gap-1">
                <label className="font-semibold">Start Date:</label>
                <input
                  type="date"
                  max={endDate as any}
                  value={startDate as any}
                  onChange={(e) => setStartDate(e.target.value as any)}
                  min={new Date().toISOString().split("T")[0]} // Set minimum date to today
                  className="border px-2 py-1 rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black"
                />
              </div>
              <div className="flex flex-col w-full gap-1">
                <label className="font-semibold">End Date:</label>
                <input
                  type="date"
                  value={endDate as any}
                  onChange={(e) => setEndDate(e.target.value as any)}
                  min={
                    startDate
                      ? (startDate as any)
                      : new Date().toISOString().split("T")[0]
                  }
                  className="border px-2 py-1 rounded-md outline-none focus:ring-2 focus:ring-primary/50 text-black border-black"
                />
              </div>
            </div>
            <h2 className="text-2xl font-bold">Select Time</h2>
            <p className="text-red-500 text-sm font-semibold mb-4">
              (Selected time will be visible to users for slot booking)
            </p>
            <div className="grid grid-cols-12 text-sm gap-2 mb-8">
              {filteredTime.map((time: any) => (
                <button
                  key={time}
                  onClick={() => toggleTime(time)}
                  className={`flex justify-center items-center text-primary py-1.5 rounded ${
                    selectedTimes.includes(time)
                      ? "bg-primary text-white"
                      : "bg-white text-black border border-primary"
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>

            <button
              disabled={loading}
              onClick={handleSubmit}
              className="bg-primary text-white w-1/4 py-2 rounded-lg hover:bg-primary/80 transition-all duration-200"
            >
              {loading ? "Please wait Submitting..." : "Submit"}
            </button>
          </div>
        </div>
        <div className="w-full">
          <ManageSlot
            group={group}
            fetched={fetched}
            loading={slotLoading}
            therapist_id={therapist_id}
            fetchSlotData={fetchSlotData}
          />
        </div>
      </div>
    </>
  );
};

export default Calender;
