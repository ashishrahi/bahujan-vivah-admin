const BasicInfoSection = ({ form, handleChange, errors }: any) => {
    return (
      <>
        <div className="col-span-2">
          <h2 className="text-lg font-semibold">Basic Information</h2>
        </div>
  
        <div>
          <label>Action Name</label>
          <input
            name="ruleName"
            value={form.ruleName}
            onChange={handleChange}
            className="p-2 border rounded-lg w-full"
          />
          {errors.ruleName && <p className="text-red-500 text-sm">{errors.ruleName}</p>}
        </div>
  
        <div>
          <label>Run Order</label>
          <input
            type="number"
            name="priority"
            value={form.priority}
            onChange={handleChange}
            className="p-2 border rounded-lg w-full"
          />
        </div>
      </>
    );
  };
  
  export default BasicInfoSection;