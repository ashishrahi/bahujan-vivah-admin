"use client";

const SessionInfoSection = ({ form, handleChange, errors }: any) => {
  return (
    <div
      className="border p-5 rounded-xl shadow-sm bg-white"
      data-therapy-note-field="therapyDateTime"
    >
      <h3 className="font-semibold text-lg mb-4">Session Info</h3>

      <input
        type="datetime-local"
        name="therapyDateTime"
        value={form.therapyDateTime}
        onChange={handleChange}
        className="p-3 border rounded w-full"
      />
      {errors.therapyDateTime && <p className="text-red-500 text-xs">{errors.therapyDateTime}</p>}
    </div>
  );
};

export default SessionInfoSection;