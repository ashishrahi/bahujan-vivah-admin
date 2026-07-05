const ExecutionSection = ({ form, handleChange }: any) => {
    return (
      <>
        <div className="col-span-2">
          <h2 className="text-lg font-semibold">Execution Settings</h2>
        </div>
  
        <div>
          <label>Retry Attempts</label>
          <input
            type="number"
            name="maxRetry"
            value={form.maxRetry}
            onChange={handleChange}
            className="p-2 border rounded-lg w-full"
          />
        </div>
      </>
    );
  };
  
  export default ExecutionSection;