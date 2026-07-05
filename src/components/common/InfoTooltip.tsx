"use client";

import { BiInfoCircle } from "react-icons/bi";


interface InfoTooltipProps {
  text: string;
  position?: "top" | "bottom";
}

const InfoTooltip: React.FC<InfoTooltipProps> = ({
  text,
  position = "top",
}) => {
  return (
    <div className="relative group inline-flex">
      <BiInfoCircle
        size={16}
        className="text-gray-400 cursor-pointer"
      />

      <div
        className={`absolute hidden group-hover:block bg-gray-800 text-white text-xs px-3 py-2 rounded shadow-lg whitespace-nowrap z-50
        ${
          position === "top"
            ? "bottom-6 left-1/2 -translate-x-1/2"
            : "top-6 left-1/2 -translate-x-1/2"
        }`}
      >
        {text}
      </div>
    </div>
  );
};

export default InfoTooltip;