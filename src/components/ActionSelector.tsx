import React from "react";
import { FormType, ActionsType } from "../types/action";
import { Mail, MessageSquareText, BadgePercent, FileText } from "lucide-react";

type Props = {
  form: FormType;
  setForm: React.Dispatch<React.SetStateAction<FormType>>;
};

const ActionSelector: React.FC<Props> = ({ form, setForm }) => {
  const actions: (keyof ActionsType)[] = [
    "email",
    "whatsapp",
    "coupon",
    "aiReport",
  ];

  const colorMap: Record<
    keyof ActionsType,
    {
      active: string;
      icon: string;
      inactiveIcon: string;
    }
  > = {
    email: {
      active: "bg-blue-50 border-blue-500 text-blue-600",
      icon: "text-blue-500",
      inactiveIcon: "text-gray-500",
    },
    whatsapp: {
      active: "bg-green-50 border-green-500 text-green-600",
      icon: "text-green-500",
      inactiveIcon: "text-gray-500",
    },
    coupon: {
      active: "bg-[#FFF4E5] border-[#FFA500] text-[#FFA500]",
      icon: "text-[#FFA500]",
      inactiveIcon: "text-gray-500",
    },
    aiReport: {
      active: "bg-purple-50 border-purple-500 text-purple-600",
      icon: "text-purple-500",
      inactiveIcon: "text-gray-500",
    },
  };

  return (
    <div className="col-span-2 bg-white border border-gray-200 rounded-xl p-5 shadow-sm">

      {/* Header */}
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-800">
          Action Configuration
        </h2>
        <p className="text-sm text-gray-500">
          Choose how automation should interact with users
        </p>
      </div>

      {/* Actions */}
      <div className="flex gap-3 flex-nowrap overflow-x-auto">
        {actions.map((key) => {
          const isActive = form.actions[key];

          const Icon =
            key === "email"
              ? Mail
              : key === "whatsapp"
              ? MessageSquareText
              : key === "coupon"
              ? BadgePercent
              : FileText;

          const styles = colorMap[key];

          return (
            <label
              key={key}
              className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all duration-200 min-w-[220px]
                ${
                  isActive
                    ? styles.active
                    : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
                }
              `}
            >
              <input
                type="checkbox"
                checked={isActive}
                onChange={() =>
                  setForm((prev) => ({
                    ...prev,
                    actions: {
                      ...prev.actions,
                      [key]: !prev.actions[key],
                    },
                  }))
                }
                className="accent-[#FFA500] w-4 h-4"
              />

              <Icon
                size={18}
                className={`${
                  isActive ? styles.icon : styles.inactiveIcon
                }`}
              />

              <div>
                <p className="capitalize font-medium">{key}</p>
                <p className="text-xs text-gray-500">
                  {key === "email" && "Send email notifications"}
                  {key === "whatsapp" && "Send WhatsApp messages"}
                  {key === "coupon" && "Offer discounts"}
                  {key === "aiReport" && "Generate AI report for user"}
                </p>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
};

export default ActionSelector;