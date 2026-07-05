import React from "react";
import { FormType } from "../types/action";

type Props = {
  form: FormType;
  handleChange: React.ChangeEventHandler<
    HTMLInputElement | HTMLSelectElement
  >;
  coupons: any[];
};

const CouponAction: React.FC<Props> = ({
  form,
  handleChange,
  coupons,
}) => {
  const selectedCoupon = coupons.find(
    (c: any) => c._id === form.couponId
  );

  return (
    <div className="col-span-2 bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-gray-800">
            Coupon Action
          </h3>
          <p className="text-xs text-gray-500">
            Select a coupon to apply in automation
          </p>
        </div>

        {selectedCoupon && (
          <span className="text-xs bg-[#FFF4E5] text-[#FFA500] px-2 py-1 rounded-md font-medium">
            Coupon Selected
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* LEFT PANEL */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Coupon
          </label>

          <select
            name="couponId"
            value={form.couponId || ""}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFA500] focus:border-[#FFA500]"
          >
            <option value="">Select Coupon</option>

            {coupons.map((c: any) => (
              <option key={c._id} value={c._id}>
                {c.code} ({c.discountPercentage}% OFF)
              </option>
            ))}
          </select>

          <p className="text-xs text-gray-400">
            Choose a coupon to apply discount
          </p>
        </div>

        {/* RIGHT PANEL - PREVIEW */}
        <div className="bg-gray-100 border border-gray-200 rounded-xl p-4 min-h-[180px] flex flex-col justify-between">
          
          <p className="text-sm font-semibold text-gray-700 mb-3">
            Preview
          </p>

          {selectedCoupon ? (
            <div className="space-y-2 text-sm text-gray-700">
              
              <div>
                <p className="text-xs text-gray-400 uppercase">
                  Code
                </p>
                <p className="font-medium text-gray-900">
                  {selectedCoupon.code}
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400 uppercase">
                  Discount
                </p>
                <p>
                  {selectedCoupon.discountPercentage}% OFF
                </p>
              </div>

              <div>
                <p className="text-xs text-gray-400 uppercase">
                  Description
                </p>
                <p className="text-gray-600">
                  {selectedCoupon.description}
                </p>
              </div>

            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-sm text-gray-400">
              Select a coupon to preview
            </div>
          )}

          {selectedCoupon && (
            <div className="text-[11px] text-gray-400 mt-3 border-t pt-2">
              Coupon will be applied automatically.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CouponAction;