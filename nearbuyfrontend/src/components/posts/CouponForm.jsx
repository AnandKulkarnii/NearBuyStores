import { useState } from "react";
import { AlertCircle } from "lucide-react";
import axios from "axios";

const CouponForm = ({ post, onCouponCreated }) => {
  const [formData, setFormData] = useState({
    code: "",
    discount: "",
    expiresAt: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:3000/api/posts/${post.id}/coupons`,
        {
          ...formData,
          discount: parseFloat(formData.discount),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      onCouponCreated();
    } catch (err) {
      setError(err.response?.data?.message || "Error creating coupon");
    } finally {
      setLoading(false);
    }
  };

  return (
    // <form onSubmit={handleSubmit} className="space-y-4">
    //   {error && (
    //     <div className="p-3 bg-red-50 text-red-700 rounded-md flex items-center gap-2">
    //       <AlertCircle className="w-5 h-5" />
    //       <span>{error}</span>
    //     </div>
    //   )}

    //   <div>
    //     <label className="block text-sm font-medium text-gray-700 mb-1">
    //       Coupon Code
    //     </label>
    //     <input
    //       type="text"
    //       name="code"
    //       value={formData.code}
    //       onChange={handleChange}
    //       className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
    //       required
    //       placeholder="e.g., SUMMER2024"
    //     />
    //   </div>

    //   <div>
    //     <label className="block text-sm font-medium text-gray-700 mb-1">
    //       Discount Amount (%)
    //     </label>
    //     <input
    //       type="number"
    //       name="discount"
    //       value={formData.discount}
    //       onChange={handleChange}
    //       min="0"
    //       max="100"
    //       className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
    //       required
    //       placeholder="e.g., 15"
    //     />
    //   </div>

    //   <div>
    //     <label className="block text-sm font-medium text-gray-700 mb-1">
    //       Expiration Date
    //     </label>
    //     <input
    //       type="datetime-local"
    //       name="expiresAt"
    //       value={formData.expiresAt}
    //       onChange={handleChange}
    //       className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
    //       required
    //     />
    //   </div>

    //   <div className="flex justify-end space-x-3">
    //     <button
    //       type="submit"
    //       disabled={loading}
    //       className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-purple-300 transition-colors duration-200"
    //     >
    //       {loading ? 'Creating...' : 'Create Coupon'}
    //     </button>
    //   </div>
    // </form>
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-2">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {[
        {
          label: "Coupon Code",
          type: "text",
          name: "code",
          placeholder: "e.g., SUMMER2024",
        },
        {
          label: "Discount Amount (%)",
          type: "number",
          name: "discount",
          placeholder: "e.g., 15",
          min: "0",
          max: "100",
        },
        {
          label: "Expiration Date",
          type: "datetime-local",
          name: "expiresAt",
        },
      ].map((field) => (
        <div key={field.name}>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {field.label}
          </label>
          <input
            type={field.type}
            name={field.name}
            value={formData[field.name]}
            onChange={handleChange}
            placeholder={field.placeholder}
            min={field.min}
            max={field.max}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors text-sm"
            required
          />
        </div>
      ))}

      <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4">
        <button
          type="submit"
          disabled={loading}
          className={`w-full sm:w-auto px-6 py-2.5 bg-teal-500 text-white rounded-full hover:bg-teal-600 transition-colors text-sm ${
            loading ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {loading ? "Creating..." : "Create Coupon"}
        </button>
      </div>
    </form>
  );
};

export default CouponForm;
