const ActionTypeSelector = ({ form, handleChange }: any) => {
    return (
      <div>
        <label>What should happen?</label>
  
        <select
          name="actionType"
          value={form.actionType}
          onChange={handleChange}
          className="p-2 border rounded-lg w-full"
        >
          <option value="EMAIL">Email</option>
          <option value="WHATSAPP">WhatsApp Message</option>
          <option value="COUPON">Coupon</option>
          <option value="AI_REPORT">AI Report</option>
        </select>
      </div>
    );
  };
  
  export default ActionTypeSelector;