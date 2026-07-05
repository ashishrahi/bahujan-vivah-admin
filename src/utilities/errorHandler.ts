// utils/errorHandler.ts

import axios, { AxiosError } from "axios";
import { toast } from "react-toastify";

type ApiErrorOptions = {
  showToast?: boolean;
  logError?: boolean;
};

export const handleApiError = (
  error: unknown,
  options?: ApiErrorOptions
) => {
  const {
    showToast = true,
    logError = true,
  } = options || {};

  let message = "Something went wrong. Please try again.";

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<any>;

    // ✅ Network error
    if (!axiosError.response) {
      message = "Unable to connect to server. Please check your internet.";
    } else {
      // ✅ ONLY backend message
      message =
        axiosError.response.data?.message ||
        axiosError.response.data?.error ||
        message;

      // ✅ validation error (optional)
      if (axiosError.response.data?.errors?.length) {
        message = axiosError.response.data.errors[0].message;
      }
    }
  } else if (error instanceof Error) {
    message = error.message;
  }

  if (logError) {
    console.error("API Error:", error);
  }

  if (showToast && message) {
    toast.error(message);
  }

  return message;
};