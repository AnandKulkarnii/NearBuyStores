// EditProductModal.jsx
import React, { useState } from "react";
import { X, Camera } from "lucide-react";
import axios from "axios";

const EditProductModal = ({ product, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: product.name,
    description: product.description,
    category: product.category,
  });
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(
    product.image ? `http://localhost:3000${product.image}` : ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        // 10MB
        setError("File size must be less than 10MB");
        return;
      }
      setImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("category", formData.category);
      if (image) {
        formDataToSend.append("image", image);
      }

      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:3000/api/products/${product.id}`,
        formDataToSend,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      onUpdate();
      onClose();
    } catch (err) {
      console.error("Update error:", err);
      setError(err.response?.data?.message || "Failed to update product");
    } finally {
      setLoading(false);
    }
  };

  const categories = ["Electronics", "Sports", "Mobile"];

  return (
    // <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    //   <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4">
    //     <div className="flex justify-between items-center mb-4">
    //       <h2 className="text-2xl font-bold text-gray-900">Edit Product</h2>
    //       <button
    //         onClick={onClose}
    //         className="text-gray-500 hover:text-gray-700"
    //       >
    //         <X className="w-6 h-6" />
    //       </button>
    //     </div>

    //     {error && (
    //       <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
    //         <p className="text-red-600">{error}</p>
    //       </div>
    //     )}

    //     <form onSubmit={handleSubmit} className="space-y-6">
    //       <div className="space-y-2">
    //         <label className="block text-sm font-medium text-gray-700">
    //           Product Name
    //         </label>
    //         <input
    //           type="text"
    //           name="name"
    //           value={formData.name}
    //           onChange={handleInputChange}
    //           className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
    //           required
    //         />
    //       </div>

    //       <div className="space-y-2">
    //         <label className="block text-sm font-medium text-gray-700">
    //           Category
    //         </label>
    //         <select
    //           name="category"
    //           value={formData.category}
    //           onChange={handleInputChange}
    //           className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
    //           required
    //         >
    //           <option value="">Select a category</option>
    //           {categories.map((category) => (
    //             <option key={category} value={category}>
    //               {category}
    //             </option>
    //           ))}
    //         </select>
    //       </div>

    //       <div className="space-y-2">
    //         <label className="block text-sm font-medium text-gray-700">
    //           Description
    //         </label>
    //         <textarea
    //           name="description"
    //           value={formData.description}
    //           onChange={handleInputChange}
    //           rows="4"
    //           className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
    //           required
    //         />
    //       </div>

    //       <div className="space-y-2">
    //         <label className="block text-sm font-medium text-gray-700">
    //           Product Image
    //         </label>
    //         <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-blue-400 transition-colors">
    //           <div className="space-y-2 text-center">
    //             {previewUrl ? (
    //               <div className="mb-4">
    //                 <img
    //                   src={previewUrl}
    //                   alt="Preview"
    //                   className="mx-auto h-48 w-48 object-cover rounded-lg"
    //                 />
    //               </div>
    //             ) : (
    //               <Camera className="mx-auto h-12 w-12 text-gray-400" />
    //             )}
    //             <div className="flex text-sm text-gray-600">
    //               <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500">
    //                 <span>Upload a file</span>
    //                 <input
    //                   type="file"
    //                   className="sr-only"
    //                   accept="image/*"
    //                   onChange={handleImageChange}
    //                 />
    //               </label>
    //               <p className="pl-1">or drag and drop</p>
    //             </div>
    //             <p className="text-xs text-gray-500">
    //               PNG, JPG, GIF up to 10MB
    //             </p>
    //           </div>
    //         </div>
    //       </div>

    //       <div className="flex justify-end space-x-3">
    //         <button
    //           type="button"
    //           onClick={onClose}
    //           className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
    //         >
    //           Cancel
    //         </button>
    //         <button
    //           type="submit"
    //           disabled={loading}
    //           className={`px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 ${
    //             loading ? "opacity-50 cursor-not-allowed" : ""
    //           }`}
    //         >
    //           {loading ? "Updating..." : "Update Product"}
    //         </button>
    //       </div>
    //     </form>
    //   </div>
    // </div>
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start md:items-center justify-center z-50 p-0 md:p-4 overflow-y-auto">
      <div className="bg-white w-full md:rounded-2xl shadow-xl md:max-w-lg mt-0 md:mt-auto">
        <div className="p-4 md:p-6">
          <div className="flex justify-between items-center mb-4 md:mb-6 sticky top-0 bg-white py-2">
            <h2 className="text-lg md:text-xl font-semibold text-gray-800">
              Edit Product
            </h2>
            <button
              onClick={onClose}
              className="p-1.5 md:p-2 text-gray-500 hover:bg-gray-50 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 rounded-xl text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              {
                label: "Product Name",
                type: "text",
                name: "name",
              },
              {
                label: "Category",
                type: "select",
                name: "category",
                options: categories,
              },
              {
                label: "Description",
                type: "textarea",
                name: "description",
                rows: 3,
              },
            ].map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  {field.label}
                </label>
                {field.type === "select" ? (
                  <select
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors text-sm"
                    required
                  >
                    <option value="">Select a category</option>
                    {field.options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                ) : field.type === "textarea" ? (
                  <textarea
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleInputChange}
                    rows={field.rows}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors text-sm"
                    required
                  />
                ) : (
                  <input
                    type={field.type}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors text-sm"
                    required
                  />
                )}
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Product Image
              </label>
              <div className="flex justify-center px-3 py-4 border-2 border-gray-200 border-dashed rounded-xl hover:border-teal-400 transition-colors">
                <div className="space-y-2 text-center w-full">
                  {previewUrl ? (
                    <div className="mb-3">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="mx-auto h-40 w-full object-contain rounded-lg"
                      />
                    </div>
                  ) : (
                    <Camera className="mx-auto h-8 w-8 text-teal-500" />
                  )}
                  <div className="flex flex-col text-sm text-gray-600 justify-center items-center gap-1">
                    <label className="cursor-pointer rounded-full font-medium text-teal-600 hover:text-teal-500">
                      <span>Upload a file</span>
                      <input
                        type="file"
                        className="sr-only"
                        accept="image/*"
                        onChange={handleImageChange}
                      />
                    </label>
                    <p>or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500">
                    PNG, JPG, GIF up to 10MB
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse md:flex-row justify-end gap-2 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={onClose}
                className="w-full md:w-auto px-3 py-2 border border-gray-200 rounded-full text-gray-600 hover:bg-gray-50 transition-colors text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className={`w-full md:w-auto px-3 py-2 bg-teal-500 text-white rounded-full hover:bg-teal-600 transition-colors text-sm ${
                  loading ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {loading ? "Updating..." : "Update Product"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditProductModal;
