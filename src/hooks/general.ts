export const formatTimestamp = (timestamp: any) => {
  const date = new Date(timestamp);

  // Convert UTC to IST (GMT+5:30)
  const options: any = {
    timeZone: "Asia/Kolkata", // IST timezone
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  };

  const formattedDate = new Intl.DateTimeFormat("en-IN", options).format(date);

  // Split the formatted date into date and time components
  const [datePart, timePart] = formattedDate.split(", ");

  return {
    date: datePart,
    time: timePart,
  };
};

// export const formatTimestamp = (timestamp: any) => {
//   const date = new Date(timestamp);

//   // Extract date components
//   const year = date.getFullYear();
//   const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-based
//   const day = String(date.getDate()).padStart(2, "0");

//   // Extract time components
//   let hours = date.getUTCHours();
//   const minutes = String(date.getUTCMinutes()).padStart(2, "0");

//   // Convert to 12-hour format and determine AM/PM
//   const ampm = hours >= 12 ? "PM" : "AM";
//   hours = hours % 12;
//   hours = hours ? hours : 12; // the hour '0' should be '12'

//   return {
//     date: `${year}-${month}-${day}`,
//     time: `${hours}:${minutes} ${ampm}`,
//   };
// };

export const getAvailableTimeSlots = (timeSlots: any) => {
  const now = new Date();
  const currentHour = now.getHours();
  const currentMinutes = now.getMinutes();

  // Function to convert 12-hour format to 24-hour format and minutes
  const convertTo24Hour = (time: string) => {
    const [hourMinute, period] = time.split(" ");
    const [hourStr, minuteStr] = hourMinute.split(":");
    let hour = parseInt(hourStr);
    const minute = parseInt(minuteStr);

    if (period?.toLowerCase() === "pm" && hour !== 12) {
      hour += 12;
    } else if (period?.toLowerCase() === "am" && hour === 12) {
      hour = 0;
    }
    return { hour, minute };
  };

  // Filter time slots that are after the current time
  return timeSlots.filter((time: any) => {
    const { hour, minute } = convertTo24Hour(time.startTime);
    return (
      hour > currentHour || (hour === currentHour && minute > currentMinutes)
    );
  });
};

export const getAvailableSortedTimeSlots = (timeSlots: any) => {
  // Function to convert 12-hour format to 24-hour format
  const convertTo24Hour = (time: string) => {
    const [hourMinute, period] = time.split(" ");
    const [hourStr, minuteStr] = hourMinute.split(":");
    let hour = parseInt(hourStr);
    const minute = parseInt(minuteStr);

    if (period?.toLowerCase() === "pm" && hour !== 12) {
      hour += 12;
    } else if (period?.toLowerCase() === "am" && hour === 12) {
      hour = 0;
    }
    return { hour, minute };
  };

  // Sort the time slots in increasing order based on start time
  return timeSlots.sort((a: any, b: any) => {
    const { hour: hourA, minute: minuteA } = convertTo24Hour(a.startTime);
    const { hour: hourB, minute: minuteB } = convertTo24Hour(b.startTime);

    // Compare hours first, then minutes if hours are equal
    if (hourA === hourB) {
      return minuteA - minuteB;
    }
    return hourA - hourB;
  });
};

export const getFilteredslots = (data: any) => {
  const slots: any = [];
  data.map((item: any) => {
    if (!item.isBooked)
      slots.push({ startTime: item?.startTime, id: item?._id });
  });
  return slots;
};

export function formatDate(inputDate: any) {
  const date = new Date(inputDate);

  // Get the year, month, and day
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are zero-based, so add 1
  const day = String(date.getDate()).padStart(2, "0"); // Pad single digit days with a leading zero

  // Return in YYYY-MM-DD format
  return `${year}-${month}-${day}`;
}

export function formatTime(inputTime: any) {
  const options = {
    year: "numeric",
    weekday: "long",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  };
  return inputTime.toLocaleString("en-US", options);
}

const PHD_FORM_KEYS = [
  "phd",
  "phdinstitutionName",
  "phdsubject",
  "phdcompletionYear",
  "phdspecialization",
] as const;

const isEmptyPhdValue = (value: unknown): boolean => {
  if (value == null) return true;
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length === 0 || trimmed === "undefined";
  }
  return false;
};

const hasExistingPhdCertificateUrl = (formData: Record<string, any>): boolean => {
  const img = formData?.phdImg;
  if (img instanceof File) return true;
  if (typeof img === "string") {
    const trimmed = img.trim();
    return (
      trimmed.length > 0 &&
      trimmed !== "undefined" &&
      !trimmed.startsWith("/api/")
    );
  }
  return false;
};

const getExistingPhdCertificateUrl = (
  formData: Record<string, any>,
): string | undefined => {
  const img = formData?.phdImg;
  if (img instanceof File) return undefined;
  if (typeof img === "string") {
    const trimmed = img.trim();
    if (
      trimmed.length > 0 &&
      trimmed !== "undefined" &&
      !trimmed.startsWith("/api/")
    ) {
      return trimmed;
    }
  }
  return undefined;
};

const hasMeaningfulPhdInput = (formData: Record<string, any>): boolean =>
  PHD_FORM_KEYS.some((key) => !isEmptyPhdValue(formData?.[key])) ||
  hasExistingPhdCertificateUrl(formData);

export const therapistHadPhd = (phd: Record<string, unknown> | null | undefined): boolean => {
  if (!phd || typeof phd !== "object") return false;
  return hasMeaningfulPhdInput({
    phd: phd.courseName,
    phdsubject: phd.subject,
    phdcompletionYear: phd.completionYear,
    phdinstitutionName: phd.institutionName,
    phdspecialization: phd.specialization,
    phdImg: phd.certificateImageUrl,
  });
};

const shouldClearPhd = (formData: Record<string, any>): boolean =>
  Boolean(formData?._hadPhd) && !hasMeaningfulPhdInput(formData);

interface FormattedAddressDetails {
  city: unknown;
  state: unknown;
  pincode: unknown;
  country: unknown;
  landmark: unknown;
  addressLine1: unknown;
  addressLine2: unknown;
}

interface FormattedBankDetails {
  ifscCode: unknown;
  bankName: unknown;
  branchName: unknown;
  accountType: unknown;
  accountNumber: unknown;
  accountHolder: unknown;
}

interface FormattedSchoolDetails {
  completionYear: unknown;
  institutionName: unknown;
}

interface FormattedGraduationDetails {
  courseName: unknown;
  subject: unknown;
  completionYear: unknown;
  institutionName: unknown;
}

interface FormattedPostGraduationDetails {
  subject: unknown;
  courseName: unknown;
  completionYear: unknown;
  institutionName: unknown;
}

interface FormattedPhdDetails {
  courseName: unknown;
  subject: unknown;
  completionYear: unknown;
  institutionName: unknown;
  specialization: unknown;
  certificateImageUrl?: unknown;
}

export interface FormattedTherapistPayload {
  bio: unknown;
  email: unknown;
  gender: unknown;
  mobile: unknown;
  license: unknown;
  title?: unknown;
  lastName: unknown;
  firstName: unknown;
  panNumber: unknown;
  experience: unknown;
  adharNumber: unknown;
  dateOfBirth: unknown;
  languages: unknown[];
  specialization: unknown[];
  specialtyTags: unknown[];
  addressDetails: FormattedAddressDetails;
  bankDetails: FormattedBankDetails;
  profileImage: unknown;
  highschoolImg: unknown;
  graduationImg: unknown;
  intermediateImg: unknown;
  postGraduationImg: unknown;
  highSchool: FormattedSchoolDetails;
  intermediate: FormattedSchoolDetails;
  graduation: FormattedGraduationDetails;
  postGraduation: FormattedPostGraduationDetails;
  phd?: FormattedPhdDetails;
  phdImg?: File;
  clearPhd?: boolean;
  removePhdCertificate?: boolean;
}

export const makeFormattedData = (formData: any): FormattedTherapistPayload => {
  const {
    bio,
    email,
    mobile,
    gender,
    license,
    lastName,
    panNumber,
    firstName,
    languages,
    experience,
    adharNumber,
    dateOfBirth,
    specialization,
    specialtyTags,
  } = formData;
  const data: FormattedTherapistPayload = {
    bio,
    email,
    gender,
    mobile,
    license,
    lastName,
    firstName,
    panNumber,
    experience,
    adharNumber,
    dateOfBirth,
    languages: [languages],
    specialization: [specialization],
    specialtyTags: [specialtyTags || []],
    addressDetails: {
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
      country: formData.country,
      landmark: formData.landmark,
      addressLine1: formData.addressLine1,
      addressLine2: formData.addressLine2,
    },
    bankDetails: {
      ifscCode: formData?.ifscCode,
      bankName: formData?.bankName,
      branchName: formData?.branchName,
      accountType: formData?.accountType,
      accountNumber: formData?.accountNumber,
      accountHolder: formData?.accountHolder,
    },
    profileImage: formData?.profileImage,
    highschoolImg: formData?.highschoolImg,
    graduationImg: formData?.graduationImg,
    intermediateImg: formData?.intermediateImg,
    postGraduationImg: formData?.postGraduationImg,
    highSchool: {
      completionYear: formData?.highSchoolcompletionYear,
      institutionName: formData?.highSchoolinstitutionName,
    },
    intermediate: {
      completionYear: formData?.intermediatecompletionYear,
      institutionName: formData?.intermediateinstitutionName,
    },
    graduation: {
      courseName: formData?.graduation,
      subject: formData?.graduatesubject,
      completionYear: formData?.graduationcompletionYear,
      institutionName: formData?.graduationinstitutionName,
    },
    postGraduation: {
      subject: formData?.postsubject,
      courseName: formData?.postgraduation,
      completionYear: formData?.postgraduationcompletionYear,
      institutionName: formData?.postgraduationinstitutionName,
    },
  };

  if (shouldClearPhd(formData)) {
    data.clearPhd = true;
  } else if (hasMeaningfulPhdInput(formData)) {
    data.phd = {
      courseName: formData?.phd ?? "",
      subject: formData?.phdsubject ?? "",
      completionYear: formData?.phdcompletionYear ?? "",
      institutionName: formData?.phdinstitutionName ?? "",
      specialization: formData?.phdspecialization ?? "",
    };
    if (
      formData?._hadPhdCertificate &&
      !getExistingPhdCertificateUrl(formData) &&
      !(formData?.phdImg instanceof File)
    ) {
      data.removePhdCertificate = true;
    } else {
      const certUrl = getExistingPhdCertificateUrl(formData);
      if (certUrl) {
        data.phd.certificateImageUrl = certUrl;
      }
    }
    if (formData?.phdImg instanceof File) {
      data.phdImg = formData.phdImg;
    }
  }

  const title = formData.title?.trim();
  if (title) {
    data.title = title;
  }

  return data;
};

export function getFilteredDates(selectedDays: any) {
  const dayIndex: {
    Sun: number;
    Mon: number;
    Tue: number;
    Wed: number;
    Thu: number;
    Fri: number;
    Sat: number;
  } = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  // Get today's date
  const startDate = new Date();
  startDate.setHours(0, 0, 0, 0); // Reset time part

  // Get the date six months from today
  const endDate = new Date();
  endDate.setMonth(endDate.getMonth() + 6);
  endDate.setHours(0, 0, 0, 0); // Reset time part

  // Convert selected day names to day indexes
  const selectedIndexes = selectedDays.map(
    (day: keyof typeof dayIndex) => dayIndex[day]
  );

  // Function to check if a date should be included based on the selected day indexes
  const isDaySelected = (date: any) => selectedIndexes.includes(date.getDay());

  // Generate all dates from start to end
  let currentDate = startDate;
  const validDates = [];

  while (currentDate <= endDate) {
    if (isDaySelected(currentDate)) validDates.push(formatDate(currentDate)); // reate a new Date object to avoid mutation
    currentDate.setDate(currentDate.getDate() + 1); // Increment date by one day
  }
  return validDates;
}

function addMinutesToTime(timeStr: string, minutes: number) {
  const timeParts = timeStr.match(/(\d+):(\d+)\s(AM|PM)/);
  if (!timeParts) throw new Error("Invalid time format");

  let hours = parseInt(timeParts[1]);
  const minutesPart = parseInt(timeParts[2]);
  const ampm = timeParts[3];
  if (ampm === "PM" && hours !== 12) hours += 12;
  if (ampm === "AM" && hours === 12) hours = 0;

  const date = new Date();
  date.setHours(hours, minutesPart, 0, 0); // Set hours and minutes

  date.setMinutes(date.getMinutes() + minutes);
  let updatedHours = date.getHours();
  const updatedMinutes = date.getMinutes();

  const newAmpm = updatedHours >= 12 ? "PM" : "AM";
  updatedHours = updatedHours % 12;
  updatedHours = updatedHours ? updatedHours : 12; // Hour '0' should be '12'

  const formattedMinutes =
    updatedMinutes < 10 ? `0${updatedMinutes}` : updatedMinutes;
  return `${updatedHours}:${formattedMinutes} ${newAmpm}`;
}

export function getTimeSlots(slots: any) {
  const timeSlots: any = [];
  slots.map((slot: any) =>
    timeSlots.push({
      startTime: slot,
      endTime: addMinutesToTime(slot, 60),
      isBooked: false,
      bookedBy: null,
    })
  );
  return timeSlots;
}

export const format12Hour = (time: any) => {
  const date = new Date(time);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "numeric",
    hour12: true,
  });
};

export const getDatesBetween = (
  startDate: string,
  endDate: string
): string[] => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (start > end) {
    throw new Error("Start date cannot be after the end date");
  }
  const datesArray: string[] = [];
  let currentDate = new Date(start);
  while (currentDate <= end) {
    datesArray.push(currentDate.toISOString().split("T")[0]);
    currentDate.setDate(currentDate.getDate() + 1);
  }
  return datesArray;
};
