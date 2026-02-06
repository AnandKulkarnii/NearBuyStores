// import React, { useState } from "react";
// import { Upload, Camera, X } from "lucide-react";
// import axios from "axios";

// const ProductUploadForm = () => {
//   const [formData, setFormData] = useState({
//     name: "",
//     description: "",
//   });
//   const [image, setImage] = useState(null);
//   const [previewUrl, setPreviewUrl] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handleImageChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       setImage(file);
//       setPreviewUrl(URL.createObjectURL(file));
//     }
//   };

//   const handleRemoveImage = () => {
//     setImage(null);
//     setPreviewUrl("");
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError("");
//     setSuccess("");

//     try {
//       const formDataToSend = new FormData();
//       formDataToSend.append("name", formData.name);
//       formDataToSend.append("description", formData.description);

//       if (image) {
//         formDataToSend.append("image", image);
//       }

//       const token = localStorage.getItem("token");
//       await axios.post("http://localhost:3000/api/products", formDataToSend, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "multipart/form-data",
//         },
//       });

//       setSuccess("Product uploaded successfully!");
//       setFormData({ name: "", description: "" });
//       setImage(null);
//       setPreviewUrl("");
//     } catch (err) {
//       setError(err.response?.data?.message || "Failed to upload product");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="w-full max-w-2xl mx-auto bg-white rounded-lg shadow-md">
//       <div className="p-6">
//         <h2 className="text-2xl font-bold text-gray-900 mb-6">
//           Upload Your Product
//         </h2>
//         <form onSubmit={handleSubmit} className="space-y-6">
//           {error && (
//             <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
//               <p className="text-red-600">{error}</p>
//             </div>
//           )}

//           {success && (
//             <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
//               <p className="text-green-600">{success}</p>
//             </div>
//           )}

//           <div className="space-y-2">
//             <label className="block text-sm font-medium text-gray-700">
//               Product Name
//             </label>
//             <input
//               type="text"
//               name="name"
//               value={formData.name}
//               onChange={handleInputChange}
//               className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//               required
//               placeholder="Enter product name"
//             />
//           </div>

//           <div className="space-y-2">
//             <label className="block text-sm font-medium text-gray-700">
//               Description
//             </label>
//             <textarea
//               name="description"
//               value={formData.description}
//               onChange={handleInputChange}
//               rows="2"
//               className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
//               required
//               placeholder="Brief description of your product"
//             />
//           </div>

//           <div className="space-y-2">
//             <label className="block text-sm font-medium text-gray-700">
//               Product Image
//             </label>
//             <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-blue-400 transition-colors">
//               <div className="space-y-2 text-center">
//                 {previewUrl ? (
//                   <div className="relative inline-block">
//                     <img
//                       src={previewUrl}
//                       alt="Preview"
//                       className="mx-auto h-48 w-48 object-cover rounded-lg"
//                     />
//                     <button
//                       type="button"
//                       onClick={handleRemoveImage}
//                       className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
//                     >
//                       <X className="w-4 h-4" />
//                     </button>
//                   </div>
//                 ) : (
//                   <div className="flex flex-col items-center">
//                     <Camera className="mx-auto h-12 w-12 text-gray-400" />
//                     <div className="mt-4 flex text-sm text-gray-600">
//                       <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500">
//                         <span>Upload a file</span>
//                         <input
//                           type="file"
//                           className="sr-only"
//                           accept="image/*"
//                           onChange={handleImageChange}
//                           required
//                         />
//                       </label>
//                       <p className="pl-1">or drag and drop</p>
//                     </div>
//                     <p className="text-xs text-gray-500 mt-2">
//                       PNG, JPG, GIF up to 10MB
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>

//           <button
//             type="submit"
//             disabled={loading}
//             className={`w-full py-3 px-4 border border-transparent rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors ${
//               loading ? "opacity-50 cursor-not-allowed" : ""
//             }`}
//           >
//             {loading ? "Uploading..." : "Upload Product"}
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default ProductUploadForm;

import React, { useEffect, useState } from "react";
import { Camera, X } from "lucide-react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

const ProductUploadForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "", // Added category field
  });
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Predefined categories
  const categories = ["Electronics", "Sports", "Mobile"];

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        console.log("Current user role:", decoded);
      } catch (error) {
        console.error("Error decoding token:", error);
      }
    }
  }, []);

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
      setImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
    setPreviewUrl("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.category) {
      setError("Please select a category");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const token = localStorage.getItem("token");
      console.log("Token:", token); // Debug log

      const formDataToSend = new FormData();
      formDataToSend.append("name", formData.name);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("category", formData.category);

      if (image) {
        formDataToSend.append("image", image);
      }

      // Log the headers being sent
      console.log("Headers:", {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      });

      const response = await axios.post(
        "http://localhost:3000/api/products",
        formDataToSend,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setSuccess("Product uploaded successfully!");
      setFormData({
        name: "",
        description: "",
        category: "",
      });
      setImage(null);
      setPreviewUrl("");

      console.log("Upload response:", response.data);
    } catch (err) {
      console.error("Upload error details:", {
        message: err.response?.data?.message,
        status: err.response?.status,
        data: err.response?.data,
      });
      setError(err.response?.data?.message || "Failed to upload product");
    } finally {
      setLoading(false);
    }
  };
  return (
    // <div className="w-full max-w-2xl mx-auto bg-white rounded-lg shadow-md">
    //   <div className="p-6">
    //     <h2 className="text-2xl font-bold text-gray-900 mb-6">
    //       Upload Your Product
    //     </h2>
    //     <form onSubmit={handleSubmit} className="space-y-6">
    //       {error && (
    //         <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
    //           <p className="text-red-600">{error}</p>
    //         </div>
    //       )}

    //       {success && (
    //         <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
    //           <p className="text-green-600">{success}</p>
    //         </div>
    //       )}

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
    //           placeholder="Enter product name"
    //         />
    //       </div>

    //       {/* Added Category Selection */}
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
    //           Short Description
    //         </label>
    //         <textarea
    //           name="description"
    //           value={formData.description}
    //           onChange={handleInputChange}
    //           rows="2"
    //           className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
    //           required
    //           placeholder="Brief description of your product"
    //         />
    //       </div>

    //       <div className="space-y-2">
    //         <label className="block text-sm font-medium text-gray-700">
    //           Product Image
    //         </label>
    //         <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-blue-400 transition-colors">
    //           <div className="space-y-2 text-center">
    //             {previewUrl ? (
    //               <div className="relative inline-block">
    //                 <img
    //                   src={previewUrl}
    //                   alt="Preview"
    //                   className="mx-auto h-48 w-48 object-cover rounded-lg"
    //                 />
    //                 <button
    //                   type="button"
    //                   onClick={handleRemoveImage}
    //                   className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
    //                 >
    //                   <X className="w-4 h-4" />
    //                 </button>
    //               </div>
    //             ) : (
    //               <div className="flex flex-col items-center">
    //                 <Camera className="mx-auto h-12 w-12 text-gray-400" />
    //                 <div className="mt-4 flex text-sm text-gray-600">
    //                   <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500">
    //                     <span>Upload a file</span>
    //                     <input
    //                       type="file"
    //                       className="sr-only"
    //                       accept="image/*"
    //                       onChange={handleImageChange}
    //                       required
    //                     />
    //                   </label>
    //                   <p className="pl-1">or drag and drop</p>
    //                 </div>
    //                 <p className="text-xs text-gray-500 mt-2">
    //                   PNG, JPG, GIF up to 10MB
    //                 </p>
    //               </div>
    //             )}
    //           </div>
    //         </div>
    //       </div>

    //       <button
    //         type="submit"
    //         disabled={loading}
    //         className={`w-full py-3 px-4 border border-transparent rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors ${
    //           loading ? "opacity-50 cursor-not-allowed" : ""
    //         }`}
    //       >
    //         {loading ? "Uploading..." : "Upload Product"}
    //       </button>
    //     </form>
    //   </div>
    // </div>
    <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-lg">
      <div className="p-8">
        <h2 className="text-2xl font-semibold text-gray-800 mb-8">
          Upload Your Product
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 bg-red-50 rounded-xl text-red-600">{error}</div>
          )}

          {success && (
            <div className="p-4 bg-teal-50 rounded-xl text-teal-600">
              {success}
            </div>
          )}

          <div className="space-y-6">
            {[
              {
                label: "Product Name",
                type: "text",
                name: "name",
                placeholder: "Enter product name",
              },
              {
                label: "Category",
                type: "select",
                name: "category",
                options: categories,
              },
              {
                label: "Short Description",
                type: "textarea",
                name: "description",
                placeholder: "Brief description of your product",
                rows: 2,
              },
            ].map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {field.label}
                </label>
                {field.type === "select" ? (
                  <select
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors"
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
                    placeholder={field.placeholder}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors"
                    required
                  />
                ) : (
                  <input
                    type={field.type}
                    name={field.name}
                    value={formData[field.name]}
                    onChange={handleInputChange}
                    placeholder={field.placeholder}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors"
                    required
                  />
                )}
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Image
              </label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-200 border-dashed rounded-xl hover:border-teal-400 transition-colors">
                <div className="space-y-2 text-center">
                  {previewUrl ? (
                    <div className="relative inline-block">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="mx-auto h-64 w-full object-cover rounded-xl"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute top-2 right-2 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors"
                      >
                        <X className="w-4 h-4 text-gray-700" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center p-6">
                      <Camera className="mx-auto h-12 w-12 text-teal-500" />
                      <div className="mt-4 flex text-sm text-gray-600">
                        <label className="relative cursor-pointer rounded-full font-medium text-teal-600 hover:text-teal-500">
                          <span>Upload a file</span>
                          <input
                            type="file"
                            className="sr-only"
                            accept="image/*"
                            onChange={handleImageChange}
                            required
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        PNG, JPG, GIF up to 10MB
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-6 rounded-full text-white bg-teal-500 hover:bg-teal-600 transition-colors font-medium ${
              loading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {loading ? "Uploading..." : "Upload Product"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProductUploadForm;
