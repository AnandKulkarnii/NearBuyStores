// // frontend/nearby/src/components/Posts/CreatePost.js
// import { useState, useEffect } from 'react';
// import axios from 'axios';

// function CreatePost() {
//   const [description, setDescription] = useState('');
//   const [rating, setRating] = useState(5);
//   const [image, setImage] = useState(null);
//   const [retailerId, setRetailerId] = useState('');
//   const [retailers, setRetailers] = useState([]);
//   const [error, setError] = useState('');

//   useEffect(() => {
//     const fetchNearbyRetailers = async () => {
//       try {
//         const token = localStorage.getItem('token');
//         const response = await axios.get('http://localhost:3000/api/retailers/nearby', {
//           headers: { Authorization: `Bearer ${token}` }
//         });
//         setRetailers(response.data);
//       } catch (err) {
//         setError('Failed to fetch retailers');
//       }
//     };

//     fetchNearbyRetailers();
//   }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const token = localStorage.getItem('token');
//       const formData = new FormData();
//       formData.append('description', description);
//       formData.append('rating', rating);
//       formData.append('retailerId', retailerId);
//       if (image) {
//         formData.append('image', image);
//       }

//       await axios.post('http://localhost:3000/api/posts', formData, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           'Content-Type': 'multipart/form-data'
//         }
//       });

//       setDescription('');
//       setRating(5);
//       setImage(null);
//       setRetailerId('');
//       alert('Post created successfully');
//     } catch (err) {
//       setError('Failed to create post');
//     }
//   };

//   return (
//     <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded-lg shadow-md">
//       <h2 className="text-2xl font-bold mb-4">Create a Post</h2>
//       {error && <p className="text-red-500 mb-4">{error}</p>}
//       <form onSubmit={handleSubmit} className="space-y-4">
//         <div>
//           <label className="block mb-1">Description</label>
//           <textarea
//             value={description}
//             onChange={(e) => setDescription(e.target.value)}
//             className="w-full px-3 py-2 border rounded"
//             required
//           />
//         </div>

//         <div>
//           <label className="block mb-1">Rating (1-5)</label>
//           <input
//             type="number"
//             min="1"
//             max="5"
//             value={rating}
//             onChange={(e) => setRating(e.target.value)}
//             className="w-full px-3 py-2 border rounded"
//             required
//           />
//         </div>

//         <div>
//           <label className="block mb-1">Select Retailer</label>
//           <select
//             value={retailerId}
//             onChange={(e) => setRetailerId(e.target.value)}
//             className="w-full px-3 py-2 border rounded"
//             required
//           >
//             <option value="">Select a retailer</option>
//             {retailers.map(retailer => (
//               <option key={retailer.id} value={retailer.id}>
//                 {retailer.email}
//               </option>
//             ))}
//           </select>
//         </div>

//         <div>
//           <label className="block mb-1">Image</label>
//           <input
//             type="file"
//             accept="image/*"
//             onChange={(e) => setImage(e.target.files[0])}
//             className="w-full px-3 py-2 border rounded"
//             required
//           />
//         </div>

//         <button
//           type="submit"
//           className="w-full bg-black text-white px-4 py-2 rounded hover:bg-black"
//         >
//           Create Post
//         </button>
//       </form>
//     </div>
//   );
// }

// export default CreatePost;

import { useState, useEffect } from "react";
import axios from "axios";
import { Star, PlusCircle, X } from "lucide-react";

function CreatePost() {
  const [description, setDescription] = useState("");
  const [rating, setRating] = useState(5);
  const [image, setImage] = useState(null);
  const [retailerId, setRetailerId] = useState("");
  const [retailers, setRetailers] = useState([]);
  const [error, setError] = useState("");
  const [userLocation, setUserLocation] = useState(null);
  const [searchRadius, setSearchRadius] = useState(10);
  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Get user's location first
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: localStorage.getItem("lat"),
            lng: localStorage.getItem("lng"),
          });
        },
        (error) => {
          setError("Please enable location services to find nearby retailers");
        }
      );
    } else {
      setError("Geolocation is not supported by your browser");
    }
  }, []);

  useEffect(() => {
    const fetchNearbyRetailers = async () => {
      if (!userLocation) return;

      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const response = await axios.get(
          "http://localhost:3000/api/posts/retailer/nearby",
          {
            headers: { Authorization: `Bearer ${token}` },
            params: {
              lat: userLocation.lat,
              lng: userLocation.lng,
              radius: searchRadius,
            },
          }
        );
        setRetailers(response.data);
        setLoading(false);
      } catch (err) {
        setError("Failed to fetch nearby retailers");
        setLoading(false);
      }
    };

    if (userLocation) {
      fetchNearbyRetailers();
    }
  }, [userLocation, searchRadius]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setPreviewImage(previewUrl);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("description", description);
      formData.append("rating", rating);
      formData.append("retailerId", retailerId);
      if (image) {
        formData.append("image", image);
      }

      await axios.post("http://localhost:3000/api/posts", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      // Reset form
      setDescription("");
      setRating(5);
      setImage(null);
      setPreviewImage(null);
      setRetailerId("");
      setLoading(false);
      alert("Post created successfully");
    } catch (err) {
      setError("Failed to create post");
      setLoading(false);
    }
  };

  const renderStars = (count) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={20}
            className={`cursor-pointer ${
              star <= count
                ? "text-yellow-400 fill-yellow-400"
                : "text-gray-300"
            }`}
            onClick={() => setRating(star)}
          />
        ))}
      </div>
    );
  };

  return (
    // <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded-lg shadow-md">
    //   <h2 className="text-2xl font-bold mb-4">Create a Post</h2>

    //   {error && (
    //     <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-4">
    //       {error}
    //     </div>
    //   )}

    //   <form onSubmit={handleSubmit} className="space-y-6">
    //     <div>
    //       <label className="block text-gray-700 mb-2">Search Radius</label>
    //       <select
    //         value={searchRadius}
    //         onChange={(e) => setSearchRadius(Number(e.target.value))}
    //         className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
    //       >
    //         <option value={5}>Within 5km</option>
    //         <option value={10}>Within 10km</option>
    //         <option value={20}>Within 20km</option>
    //         <option value={50}>Within 50km</option>
    //       </select>
    //     </div>

    //     <div>
    //       <label className="block text-gray-700 mb-2">Select Retailer</label>
    //       <select
    //         value={retailerId}
    //         onChange={(e) => setRetailerId(e.target.value)}
    //         className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
    //         required
    //       >
    //         <option value="">Select a retailer</option>
    //         {retailers.map(retailer => (
    //           <option key={retailer.id} value={retailer.id}>
    //             {retailer.email} ({retailer.distance.toFixed(1)}km away)
    //           </option>
    //         ))}
    //       </select>
    //     </div>

    //     <div>
    //       <label className="block text-gray-700 mb-2">Rating</label>
    //       {renderStars(rating)}
    //     </div>

    //     <div>
    //       <label className="block text-gray-700 mb-2">Description</label>
    //       <textarea
    //         value={description}
    //         onChange={(e) => setDescription(e.target.value)}
    //         className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
    //         rows="4"
    //         required
    //       />
    //     </div>

    //     <div>
    //       <label className="block text-gray-700 mb-2">Image</label>
    //       <input
    //         type="file"
    //         accept="image/*"
    //         onChange={handleImageChange}
    //         className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
    //         required
    //       />
    //       {previewImage && (
    //         <div className="mt-2">
    //           <img
    //             src={previewImage}
    //             alt="Preview"
    //             className="max-h-48 rounded-lg object-cover"
    //           />
    //         </div>
    //       )}
    //     </div>

    //     <button
    //       type="submit"
    //       disabled={loading}
    //       className={`w-full py-2 px-4 rounded-lg text-white ${
    //         loading
    //           ? 'bg-black-400 cursor-not-allowed'
    //           : 'bg-black hover:bg-black'
    //       }`}
    //     >
    //       {loading ? (
    //         <span className="flex items-center justify-center">
    //           <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
    //           Creating Post...
    //         </span>
    //       ) : (
    //         'Create Post'
    //       )}
    //     </button>
    //   </form>
    // </div>
    <div className=" mx-auto">
      <div className="bg-white rounded-xl border border-gray-100 p-6 lg:p-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
            <PlusCircle className="w-5 h-5 text-purple-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Create a Post</h2>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Search Radius */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Radius
            </label>
            <select
              value={searchRadius}
              onChange={(e) => setSearchRadius(Number(e.target.value))}
              className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
            >
              <option value={5}>Within 5km</option>
              <option value={10}>Within 10km</option>
              <option value={20}>Within 20km</option>
              <option value={50}>Within 50km</option>
            </select>
          </div>

          {/* Retailer Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Retailer
            </label>
            <select
              value={retailerId}
              onChange={(e) => setRetailerId(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
              required
            >
              <option value="">Select a retailer</option>
              {retailers.map((retailer) => (
                <option key={retailer.id} value={retailer.id}>
                  {retailer.email} ({retailer.distance.toFixed(1)}km away)
                </option>
              ))}
            </select>
          </div>

          {/* Rating */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rating
            </label>
            <div className="flex gap-1">{renderStars(rating)}</div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors resize-none"
              rows="4"
              placeholder="Write your post description..."
              required
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Image
            </label>
            <div className="mt-1 flex justify-center px-6 py-8 border-2 border-dashed border-gray-200 rounded-lg hover:border-purple-400 transition-colors">
              <div className="text-center">
                <div className="mt-4 flex text-sm text-gray-600">
                  <label className="relative cursor-pointer bg-white rounded-md font-medium text-purple-600 hover:text-purple-500">
                    <span>Upload a photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="sr-only"
                      required
                    />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500">
                  PNG, JPG, GIF up to 10MB
                </p>
              </div>
            </div>

            {/* Image Preview */}
            {previewImage && (
              <div className="mt-4">
                <div className="relative rounded-lg overflow">
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="w-full h-48 object-contain rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewImage(null);
                      setImage(null);
                    }}
                    className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-sm hover:bg-gray-100"
                  >
                    <X className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`
          w-full px-4 py-3 rounded-lg text-sm font-medium text-white
          transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500
          ${
            loading
              ? "bg-purple-400 cursor-not-allowed"
              : "bg-purple-600 hover:bg-purple-700"
          }
        `}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Creating Post...
              </span>
            ) : (
              "Create Post"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreatePost;
