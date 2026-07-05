"use client";

import InfoTooltip from "./common/InfoTooltip";


const triggerDescriptions: Record<string, string> = {
  REGISTERED_NO_PURCHASE_DAYS:
    "Triggers when a user registers but does not make any successful purchase within the specified number of days.",
  AFTER_SESSION_DAYS:
    "Runs after user completes a session and specified days have passed.",
  SESSION_COUNT:
    "Runs when user completes the exact number of sessions.",
  // INACTIVE_DAYS:
  //   "Runs when user has not completed any session for given number of days.",
  RENEWAL:
    "Runs when user's package is about to expire or sessions are almost finished.",
};

const TriggerSection = ({ form, handleChange, getTriggerValueLabel }: any) => {
  return (
    <>
      <div className="col-span-2">
        <h2 className="text-lg font-semibold">Trigger Configuration</h2>
      </div>

      <div>
        <label className="flex items-center gap-1">
          When should this automation run?
          <InfoTooltip text={triggerDescriptions[form.triggerType]} />
        </label>

        <select
          name="triggerType"
          value={form.triggerType}
          onChange={handleChange}
          className="p-2 border rounded-lg w-full"
        >
          
          <option value="REGISTERED_NO_PURCHASE_DAYS">
            Registered No Purchase Days
          </option>
          <option value="AFTER_SESSION_DAYS">
            After Session Days
          </option>
          <option value="SESSION_COUNT">
            Session Count
          </option>
          {/* <option value="INACTIVE_DAYS">
            Inactive Days
          </option> */}
          <option value="RENEWAL">
            Package Renewal
          </option>
        </select>
      </div>

      <div>
        <label className="flex items-center gap-1">
          {form.triggerType === "RENEWAL"
            ? "Remaining sessions threshold"
            : getTriggerValueLabel()}
          <InfoTooltip text={triggerDescriptions[form.triggerType]} />
        </label>

        <input
          type="number"
          name="triggerValue"
          min={1}
          value={form.triggerValue}
          onChange={handleChange}
          className="p-2 border rounded-lg w-full"
        />
      </div>
    </>
  );
};

export default TriggerSection;