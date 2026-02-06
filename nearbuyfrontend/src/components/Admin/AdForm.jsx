import { useState, useEffect } from "react";
import axios from "axios";
import {
  Edit2,
  Navigation,
  Trash2,
  X,
  AlertCircle,
  Plus,
  Search,
  ExternalLink,
  Store,
  TagIcon,
} from "lucide-react";

export function AdForm() {
  const [ad, setAd] = useState({
    image: null,
    link: "",
    radius: "",
    region: "",
  });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("image", ad.image);
      formData.append("link", ad.link);
      formData.append("radius", ad.radius);
      formData.append("region", ad.region);

      await axios.post("http://localhost:3000/api/ads", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setAd({
        image: null,
        link: "",
        radius: "",
        region: "",
      });
      alert("Ad created successfully");
    } catch (err) {
      setError("Failed to create ad");
    }
  };
  const [imagePreview, setImagePreview] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setAd({ ...ad, image: file });

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setImagePreview(null);
    }
  };
  return (
    // <div className="max-w-md mx-auto mt-8">
    //   <h2 className="text-xl font-bold mb-4">Create New Advertisement</h2>
    //   {error && <p className="text-red-500 mb-4">{error}</p>}
    //   <form onSubmit={handleSubmit} className="space-y-4">
    //     <div>
    //       <input
    //         type="file"
    //         accept="image/*"
    //         onChange={(e) => setAd({ ...ad, image: e.target.files[0] })}
    //         className="w-full px-3 py-2 border rounded"
    //         required
    //       />
    //     </div>
    //     <div>
    //       <input
    //         type="url"
    //         value={ad.link}
    //         onChange={(e) => setAd({ ...ad, link: e.target.value })}
    //         placeholder="Advertisement Link"
    //         className="w-full px-3 py-2 border rounded"
    //         required
    //       />
    //     </div>
    //     <div>
    //       <input
    //         type="number"
    //         value={ad.radius}
    //         onChange={(e) => setAd({ ...ad, radius: e.target.value })}
    //         placeholder="Radius (km)"
    //         className="w-full px-3 py-2 border rounded"
    //         required
    //       />
    //     </div>
    //     <div>
    //       <input
    //         type="text"
    //         value={ad.region}
    //         onChange={(e) => setAd({ ...ad, region: e.target.value })}
    //         placeholder="Region"
    //         className="w-full px-3 py-2 border rounded"
    //         required
    //       />
    //     </div>
    //     <button
    //       type="submit"
    //       className="w-full bg-black text-white px-4 py-2 rounded hover:bg-black"
    //     >
    //       Create Ad
    //     </button>
    //   </form>
    // </div>
    <div className="max-w-md mx-auto mt-8">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">
        Create New Advertisement
      </h2>

      {error && (
        <div className="mb-6 p-4 bg-red-50 rounded-xl text-red-600">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 bg-white p-6 rounded-2xl shadow-lg"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Image
          </label>
          {imagePreview && (
            <div className="mb-4 relative rounded-xl overflow-hidden">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-full h-64 object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setImagePreview(null);
                  setAd({ ...ad, image: null });
                }}
                className="absolute top-2 right-2 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:bg-teal-50 file:text-teal-600 hover:file:bg-teal-100"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Advertisement Link
          </label>
          <input
            type="url"
            value={ad.link}
            onChange={(e) => setAd({ ...ad, link: e.target.value })}
            placeholder="https://example.com"
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Radius (km)
          </label>
          <input
            type="number"
            value={ad.radius}
            onChange={(e) => setAd({ ...ad, radius: e.target.value })}
            placeholder="Enter radius in kilometers"
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Region
          </label>
          <input
            type="text"
            value={ad.region}
            onChange={(e) => setAd({ ...ad, region: e.target.value })}
            placeholder="Enter region name"
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors"
            required
          />
        </div>

        <button
          type="submit"
          className="w-full bg-teal-500 text-white px-6 py-3 rounded-full font-medium hover:bg-teal-600 transition-colors"
        >
          Create Advertisement
        </button>
      </form>
    </div>
  );
}

export function AdDisplay() {
  const [ads, setAds] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAds = async () => {
      try {
        navigator.geolocation.getCurrentPosition(async (position) => {
          const response = await axios.get(`http://localhost:3000/api/ads`, {
            params: {
              lat: localStorage.getItem("lat"),
              lng: localStorage.getItem("lng"),
            },
          });
          setAds(response.data);
        });
      } catch (err) {
        setError("Failed to fetch ads");
      }
    };
    fetchAds();
  }, []);

  const handleGetDirections = (retailerLat, retailerLng) => {
    const userLat = localStorage.getItem("lat");
    const userLng = localStorage.getItem("lng");
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${retailerLat},${retailerLng}`;
    window.open(googleMapsUrl, "_blank");
  };

  return (
    // <div className="mt-8">
    //   <h2 className="text-xl font-bold mb-4">Nearby Offers</h2>
    //   {error && <p className="text-red-500 mb-4">{error}</p>}
    //   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    //     {ads.map((ad) => (
    //       <div
    //         key={ad.id}
    //         className="border rounded-lg overflow-hidden shadow-md bg-white"
    //       >
    //         <img
    //           src={`http://localhost:3000${ad.image}`}
    //           alt="Advertisement"
    //           className="w-full h-48 object-cover"
    //         />
    //         <div className="p-4">
    //           <div className="mb-3">
    //             <p className="text-sm text-gray-600 mb-1">
    //               From: {ad.retailer.email}
    //             </p>
    //             <span className="text-xs text-gray-500">
    //               Type: {ad.retailer.type}
    //             </span>
    //           </div>

    //           <div className="flex items-center justify-between gap-2">
    //             <a
    //               href={ad.link}
    //               target="_blank"
    //               rel="noopener noreferrer"
    //               className="text-blue-500 hover:underline text-sm"
    //             >
    //               Learn More
    //             </a>
    //             <button
    //               onClick={() =>
    //                 handleGetDirections(ad.retailer.lat, ad.retailer.lng)
    //               }
    //               className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors"
    //             >
    //               <Navigation className="w-4 h-4" />
    //               Get Directions
    //             </button>
    //           </div>
    //         </div>
    //       </div>
    //     ))}
    //   </div>

    //   {ads.length === 0 && (
    //     <div className="text-center py-12 text-gray-500">
    //       No nearby offers available
    //     </div>
    //   )}
    // </div>
    <div className="max-w-7xl mx-auto">
      {/* Header */}

      {/* Error Alert */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Ads Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {ads.length === 0 ? (
          <div className="col-span-full">
            <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-50 flex items-center justify-center">
                <Search className="w-8 h-8 text-purple-300" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No Offers Found
              </h3>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                No nearby offers available at the moment. Check back later!
              </p>
            </div>
          </div>
        ) : (
          ads.map((ad) => (
            <div
              key={ad.id}
              className="bg-white rounded-xl border border-gray-100 overflow-hidden group hover:shadow-lg transition-all duration-200"
            >
              {/* Image Section */}
              <div className="relative aspect-[4/3]">
                <img
                  src={`http://localhost:3000${ad.image}`}
                  alt="Advertisement"
                  className="w-full h-full object-contain p-3"
                />
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1.5 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-gray-700">
                    {ad.retailer.type}
                  </span>
                </div>
              </div>

              {/* Content Section */}
              <div className="p-5">
                {/* Retailer Info */}
                <div className="mb-5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center">
                      <Store className="w-4 h-4 text-purple-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {ad.retailer.email}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={ad.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Learn More
                  </a>
                  <button
                    onClick={() =>
                      handleGetDirections(ad.retailer.lat, ad.retailer.lng)
                    }
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 bg-gray-50 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <Navigation className="w-4 h-4" />
                    Get Directions
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function AdRetailerDisplay({ handleTabChange }) {
  const [ads, setAds] = useState([]);
  const [error, setError] = useState("");
  const [deleteStatus, setDeleteStatus] = useState({
    show: false,
    message: "",
    isError: false,
  });
  const [editingAd, setEditingAd] = useState(null);
  const [updateStatus, setUpdateStatus] = useState({
    show: false,
    message: "",
    isError: false,
  });

  useEffect(() => {
    fetchAds();
  }, []);

  const fetchAds = async () => {
    try {
      const response = await axios.get(`http://localhost:3000/api/ads/ads`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      setAds(response.data);
    } catch (err) {
      setError("Failed to fetch ads");
    }
  };

  const handleDelete = async (adId) => {
    try {
      await axios.delete(`http://localhost:3000/api/ads/${adId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });

      setAds((prevAds) => prevAds.filter((ad) => ad.id !== adId));
      setDeleteStatus({
        show: true,
        message: "Advertisement deleted successfully",
        isError: false,
      });

      setTimeout(() => {
        setDeleteStatus({ show: false, message: "", isError: false });
      }, 3000);
    } catch (err) {
      setDeleteStatus({
        show: true,
        message: "Failed to delete advertisement",
        isError: true,
      });
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();

      if (editingAd.newImage) {
        formData.append("image", editingAd.newImage);
      }
      formData.append("link", editingAd.link);
      formData.append("radius", editingAd.radius);
      formData.append("region", editingAd.region);

      await axios.put(
        `http://localhost:3000/api/ads/${editingAd.id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // Refresh ads list
      await fetchAds();

      setUpdateStatus({
        show: true,
        message: "Advertisement updated successfully",
        isError: false,
      });

      setTimeout(() => {
        setUpdateStatus({ show: false, message: "", isError: false });
      }, 3000);

      setEditingAd(null);
    } catch (err) {
      setUpdateStatus({
        show: true,
        message: "Failed to update advertisement",
        isError: true,
      });
    }
  };

  return (
    <div className="mt-8">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">
        Your Advertisements
      </h2>

      {error && (
        <div className="mb-6 p-4 bg-red-50 rounded-xl text-red-600">
          {error}
        </div>
      )}

      {deleteStatus.show && (
        <div
          className={`mb-6 p-4 rounded-xl ${
            deleteStatus.isError
              ? "bg-red-50 text-red-600"
              : "bg-teal-50 text-teal-600"
          }`}
        >
          {deleteStatus.message}
        </div>
      )}

      {updateStatus.show && (
        <div
          className={`mb-6 p-4 rounded-xl ${
            updateStatus.isError
              ? "bg-red-50 text-red-600"
              : "bg-teal-50 text-teal-600"
          }`}
        >
          {updateStatus.message}
        </div>
      )}

      {ads.length === 0 ? (
        <div className="min-h-[400px] flex items-center justify-center">
          <div className="text-center">
            <div className="bg-gray-50 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
              <AlertCircle className="w-12 h-12 text-teal-500" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No Advertisements Yet
            </h3>
            <p className="text-gray-500 mb-6">
              Create your first advertisement to get started
            </p>
            <button
              onClick={() => handleTabChange("ads")}
              className="inline-flex items-center gap-2 px-6 py-3 bg-teal-500 text-white rounded-full hover:bg-teal-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create New Ad
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ads.map((ad) => (
            <div
              key={ad.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden transition-all hover:shadow-xl"
            >
              {editingAd?.id === ad.id ? (
                <form onSubmit={handleUpdate} className="p-6 space-y-6">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setEditingAd(null)}
                      className="p-2 text-gray-500 hover:bg-gray-50 rounded-full transition-colors"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Update Image
                    </label>
                    {editingAd.newImage && (
                      <div className="mb-4 relative rounded-xl overflow-hidden">
                        <img
                          src={URL.createObjectURL(editingAd.newImage)}
                          alt="Preview"
                          className="w-full h-64 object-cover"
                        />
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        setEditingAd({
                          ...editingAd,
                          newImage: e.target.files[0],
                        })
                      }
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:bg-teal-50 file:text-teal-600 hover:file:bg-teal-100"
                    />
                  </div>

                  <div className="space-y-4">
                    {[
                      { label: "Link", type: "url", value: editingAd.link },
                      {
                        label: "Radius (km)",
                        type: "number",
                        value: editingAd.radius,
                      },
                      {
                        label: "Region",
                        type: "text",
                        value: editingAd.region,
                      },
                    ].map((field) => (
                      <div key={field.label}>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          {field.label}
                        </label>
                        <input
                          type={field.type}
                          value={field.value}
                          onChange={(e) =>
                            setEditingAd({
                              ...editingAd,
                              [field.label.toLowerCase()]: e.target.value,
                            })
                          }
                          className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 transition-colors"
                          required
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-teal-500 text-white px-6 py-3 rounded-full font-medium hover:bg-teal-600 transition-colors"
                  >
                    Update Advertisement
                  </button>
                </form>
              ) : (
                <>
                  <div className="relative">
                    <img
                      src={`http://localhost:3000${ad.image}`}
                      alt="Advertisement"
                      className="w-full h-64 object-cover"
                    />
                    <div className="absolute top-4 right-4 flex gap-2">
                      <button
                        onClick={() =>
                          setEditingAd({
                            id: ad.id,
                            link: ad.link,
                            radius: ad.radius,
                            region: ad.region,
                          })
                        }
                        className="p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors"
                      >
                        <Edit2 size={18} className="text-gray-700" />
                      </button>
                      <button
                        onClick={() => handleDelete(ad.id)}
                        className="p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors"
                      >
                        <Trash2 size={18} className="text-gray-700" />
                      </button>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="space-y-2 mb-4">
                      <p className="text-gray-600">From: {ad.retailer.email}</p>
                      <p className="text-gray-600">Region: {ad.region}</p>
                      <p className="text-gray-600">Radius: {ad.radius}km</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <a
                        href={ad.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-teal-50 text-teal-600 rounded-full hover:bg-teal-100 transition-colors"
                      >
                        Learn More
                      </a>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
