"use client";

const ActionButtons = ({ loading, form, onClose }: any) => {
  return (
    <div className="flex gap-3 justify-end">

      <button
        type="submit"
        disabled={!!loading}
        className="px-5 py-2 bg-primary text-white rounded disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none"
      >
        {loading ? "Saving..." : form._id ? "Update" : "Save"}
      </button>

      <button
        type="button"
        onClick={onClose}
        className="px-5 py-2 bg-gray-400 text-white rounded"
      >
        Cancel
      </button>

    </div>
  );
};

export default ActionButtons;