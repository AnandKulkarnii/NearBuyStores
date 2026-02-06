// import { useState } from "react";
// import axios from "axios";
// import { AlertCircle, Upload, Package, X } from "lucide-react";
// function ProductRequestForm() {
//   const [product, setProduct] = useState("");
//   const [type, setType] = useState("ELEC");
//   const [image, setImage] = useState(null);
//   const [error, setError] = useState("");
//   const [imagePreview, setImagePreview] = useState(null);

//   const handleImageChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       if (file.size > 10 * 1024 * 1024) {
//         setError("File size must be less than 10MB");
//         return;
//       }

//       setImage(file);
//       const reader = new FileReader();
//       reader.onloadend = () => {
//         setImagePreview(reader.result);
//       };
//       reader.readAsDataURL(file);
//       setError("");
//     }
//   };

//   const handleRemoveImage = () => {
//     setImage(null);
//     setImagePreview(null);
//   };
//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const token = localStorage.getItem("token");
//       const formData = new FormData();
//       formData.append("productName", product);
//       formData.append("status", "pending");
//       formData.append("type", type);
//       if (image) {
//         formData.append("image", image);
//       }

//       await axios.post("http://localhost:3000/api/requests", formData, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "multipart/form-data",
//         },
//       });
//       window.location.reload(false);
//       setProduct("");
//       setType("ELEC");
//       setImage(null);
//       alert("Request submitted");
//       formData.delete();
//     } catch (err) {
//       // setError("Failed to submit request");
//     }
//   };

//   return (
//     // <form onSubmit={handleSubmit} className="mt-8 space-y-4">
//     //   <h2 className="text-xl font-bold">Request a Product</h2>
//     //   {error && <p className="text-red-500">{error}</p>}
//     //   <div>
//     //     <input
//     //       type="text"
//     //       value={product}
//     //       onChange={(e) => setProduct(e.target.value)}
//     //       placeholder="Product Name"
//     //       required
//     //       className="w-full px-3 py-2 border rounded"
//     //     />
//     //   </div>
//     //   <div>
//     //     <select
//     //       value={type}
//     //       onChange={(e) => setType(e.target.value)}
//     //       className="w-full px-3 py-2 border rounded"
//     //     >
//     //       <option value="ELEC">ELECTRONICS</option>
//     //       <option value="MOBILE">MOBILE</option>
//     //       <option value="SPORTS">SPORTS</option>
//     //     </select>
//     //   </div>
//     //   <div>
//     //     <input
//     //       type="file"
//     //       accept="image/*"
//     //       onChange={(e) => setImage(e.target.files[0])}
//     //       className="w-full px-3 py-2 border rounded"
//     //     />
//     //   </div>
//     //   <button
//     //     type="submit"
//     //     className="w-full bg-black text-white px-4 py-2 rounded"
//     //   >
//     //     Request
//     //   </button>
//     // </form>
//     <div className="bg-white rounded-xl shadow-sm py-6">
//       <div className="mx-auto px-6">
//         {/* Form Header */}
//         <div className="mb-8">
//           <div className="flex items-center gap-3 mb-2">
//             <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
//               <Package className="w-5 h-5 text-purple-600" />
//             </div>
//             <h1 className="text-xl font-semibold text-gray-900">
//               Request a Product
//             </h1>
//           </div>
//           <p className="text-sm text-gray-500 ml-13">
//             Fill in the details below to request a new product
//           </p>
//         </div>

//         {/* Error Alert */}
//         {error && (
//           <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
//             <AlertCircle className="w-5 h-5 text-red-500" />
//             <p className="text-sm text-red-600">{error}</p>
//           </div>
//         )}

//         <form onSubmit={handleSubmit} className="space-y-6">
//           {/* Product Name */}
//           <div>
//             <label
//               htmlFor="product"
//               className="block text-sm font-medium text-gray-700 mb-2"
//             >
//               Product Name
//             </label>
//             <input
//               id="product"
//               type="text"
//               value={product}
//               onChange={(e) => setProduct(e.target.value)}
//               placeholder="Enter product name"
//               required
//               className="w-full px-4 py-2.5 text-sm text-gray-900 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors placeholder:text-gray-400"
//             />
//           </div>

//           {/* Product Type */}
//           <div>
//             <label
//               htmlFor="type"
//               className="block text-sm font-medium text-gray-700 mb-2"
//             >
//               Product Category
//             </label>
//             <select
//               id="type"
//               value={type}
//               onChange={(e) => setType(e.target.value)}
//               className="w-full px-4 py-2.5 text-sm text-gray-900 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors appearance-none"
//             >
//               <option value="ELEC">Electronics</option>
//               <option value="MOBILE">Mobile</option>
//               <option value="SPORTS">Sports</option>
//             </select>
//           </div>

//           {/* Image Upload */}
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Product Image
//             </label>
//             {!imagePreview ? (
//               <div className="mt-1 flex justify-center px-6 py-8 border-2 border-dashed border-gray-200 rounded-lg hover:border-purple-400 transition-colors">
//                 <div className="text-center">
//                   <Upload className="mx-auto h-12 w-12 text-gray-300" />
//                   <div className="mt-4 flex text-sm text-gray-600">
//                     <label
//                       htmlFor="file-upload"
//                       className="relative cursor-pointer bg-white rounded-md font-medium text-purple-600 hover:text-purple-500"
//                     >
//                       <span>Upload a file</span>
//                       <input
//                         id="file-upload"
//                         name="file-upload"
//                         type="file"
//                         accept="image/*"
//                         onChange={handleImageChange}
//                         className="sr-only"
//                       />
//                     </label>
//                     <p className="pl-1">or drag and drop</p>
//                   </div>
//                   <p className="text-xs text-gray-500">
//                     PNG, JPG, GIF up to 10MB
//                   </p>
//                 </div>
//               </div>
//             ) : (
//               <div className="relative mt-1">
//                 <div className="relative w-full h-64 rounded-lg overflow-hidden">
//                   <img
//                     src={imagePreview}
//                     alt="Preview"
//                     className="w-full h-full object-contain"
//                   />
//                   <button
//                     type="button"
//                     onClick={handleRemoveImage}
//                     className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-sm hover:bg-gray-100"
//                   >
//                     <X className="w-5 h-5 text-gray-500" />
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>

//           {/* Submit Button */}
//           <button
//             type="submit"
//             className="w-full px-4 py-3 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             Submit Request
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// }

// export default ProductRequestForm;

import { useState } from "react";
import axios from "axios";
import { AlertCircle, Upload, Package, X } from "lucide-react";

function ProductRequestForm() {
  const [product, setProduct] = useState("");
  const [type, setType] = useState("ELEC");
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [expectedPrice, setExpectedPrice] = useState("");

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setError("File size must be less than 10MB");
        return;
      }

      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError("");
    }
  };

  const handleRemoveImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  const handlePriceChange = (e) => {
    const value = e.target.value;
    // Only allow positive integers
    if (value === "" || (/^\d+$/.test(value) && parseInt(value) >= 0)) {
      setExpectedPrice(value);
      setError("");
    } else {
      setError("Please enter a valid positive number");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("productName", product);
      formData.append("status", "pending");
      formData.append("type", type);
      formData.append("expectedPrice", expectedPrice);
      if (image) {
        formData.append("image", image);
      }

      await axios.post("http://localhost:3000/api/requests", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      window.location.reload(false);
      setProduct("");
      setType("ELEC");
      setImage(null);
      setExpectedPrice("");
      alert("Request submitted");
      formData.delete();
    } catch (err) {
      //setError("Failed to submit request");
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm py-6">
      <div className="mx-auto px-6">
        {/* Form Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
              <Package className="w-5 h-5 text-purple-600" />
            </div>
            <h1 className="text-xl font-semibold text-gray-900">
              Request a Product
            </h1>
          </div>
          <p className="text-sm text-gray-500 ml-13">
            Fill in the details below to request a new product
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Product Name */}
          <div>
            <label
              htmlFor="product"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Product Name
            </label>
            <input
              id="product"
              type="text"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              placeholder="Enter product name"
              required
              className="w-full px-4 py-2.5 text-sm text-gray-900 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors placeholder:text-gray-400"
            />
          </div>

          {/* Expected Price */}
          <div>
            <label
              htmlFor="expectedPrice"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Expected Price
            </label>
            <input
              id="expectedPrice"
              type="text"
              value={expectedPrice}
              onChange={handlePriceChange}
              placeholder="Enter expected price"
              required
              className="w-full px-4 py-2.5 text-sm text-gray-900 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors placeholder:text-gray-400"
            />
          </div>

          {/* Product Type */}
          <div>
            <label
              htmlFor="type"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Product Category
            </label>
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-4 py-2.5 text-sm text-gray-900 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors appearance-none"
            >
              <option value="ELEC">Electronics</option>
              <option value="MOBILE">Mobile</option>
              <option value="SPORTS">Sports</option>
            </select>
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Product Image
            </label>
            {!imagePreview ? (
              <div className="mt-1 flex justify-center px-6 py-8 border-2 border-dashed border-gray-200 rounded-lg hover:border-purple-400 transition-colors">
                <div className="text-center">
                  <Upload className="mx-auto h-12 w-12 text-gray-300" />
                  <div className="mt-4 flex text-sm text-gray-600">
                    <label
                      htmlFor="file-upload"
                      className="relative cursor-pointer bg-white rounded-md font-medium text-purple-600 hover:text-purple-500"
                    >
                      <span>Upload a file</span>
                      <input
                        id="file-upload"
                        name="file-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="sr-only"
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-gray-500">
                    PNG, JPG, GIF up to 10MB
                  </p>
                </div>
              </div>
            ) : (
              <div className="relative mt-1">
                <div className="relative w-full h-64 rounded-lg overflow-hidden">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-sm hover:bg-gray-100"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full px-4 py-3 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Submit Request
          </button>
        </form>
      </div>
    </div>
  );
}

export default ProductRequestForm;
