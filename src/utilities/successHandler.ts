// utils/successHandler.ts
import { toast } from "react-toastify";

export const handleApiSuccess = (response: any) => {
  const message =
    response?.message ||
    response?.data?.message;

  if (message) {
    toast.success(message);
  }

  return message;
};