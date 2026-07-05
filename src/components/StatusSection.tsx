import ToggleButton from "./common/ToggleButton";

const StatusSection = ({ form, setForm }: any) => {
    return (
      <>
        <div className="col-span-2">
          <h2 className="text-lg font-semibold">Status</h2>
        </div>
  
        <div className="flex items-center justify-between col-span-2">
          <label>Enable this automation</label>
  
          <ToggleButton
            data={form.isActive}
            setState={() =>
              setForm((p: any) => ({
                ...p,
                isActive: !p.isActive,
              }))
            }
          />
        </div>
      </>
    );
  };
  
  export default StatusSection;