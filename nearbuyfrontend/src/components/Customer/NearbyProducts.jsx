import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { MapPin, Store, Navigation } from "lucide-react";

const NearbyProducts = () => {
  const navigate = useNavigate();
  const [retailers, setRetailers] = useState([]);
  const [error, setError] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(false);

  // Get user's location
  useEffect(() => {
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

  // Fetch nearby retailers when location is available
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
              radius: 25,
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
  }, [userLocation]);

  const handleRetailerClick = (retailerId, retailerName) => {
    navigate(`/retailer/${retailerId}/${retailerName}`);
  };

  const handleGetDirections = (e, address) => {
    e.stopPropagation(); // Prevent card click event
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${
      userLocation.lat
    },${userLocation.lng}&destination=${encodeURIComponent(address)}`;
    window.open(googleMapsUrl, "_blank");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    // <div className="container mx-auto px-4 py-8">
    //   {error && (
    //     <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
    //       {error}
    //     </div>
    //   )}

    //   <h2 className="text-2xl font-bold text-gray-800 mb-6">
    //     Nearby Retailers
    //   </h2>

    //   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    //     {retailers.map((retailer) => (
    //       <div
    //         key={retailer.id}
    //         onClick={() => handleRetailerClick(retailer.id)}
    //         className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 overflow-hidden cursor-pointer transform hover:-translate-y-1"
    //       >
    //         {/* Card Header */}
    //         <div className="bg-gray-50 p-4 border-b">
    //           <div className="flex items-center gap-3">
    //             <div className="p-2 bg-blue-100 rounded-full">
    //               <Store className="w-6 h-6 text-blue-600" />
    //             </div>
    //             <h3 className="text-lg font-semibold text-gray-800 truncate">
    //               {retailer.email}
    //             </h3>
    //           </div>
    //         </div>

    //         {/* Card Body */}
    //         <div className="p-4">
    //           <div className="flex items-start gap-2 mb-4">
    //             <MapPin className="w-5 h-5 text-gray-500 flex-shrink-0 mt-1" />
    //             <p className="text-gray-600 text-sm">{retailer.address}</p>
    //           </div>

    //           <div className="flex items-center justify-between">
    //             <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
    //               {retailer.distance?.toFixed(1)}km away
    //             </span>

    //             <button
    //               onClick={(e) => handleGetDirections(e, retailer.address)}
    //               className="flex items-center gap-2 px-3 py-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
    //             >
    //               <Navigation className="w-4 h-4" />
    //               <span className="text-sm">Directions</span>
    //             </button>
    //           </div>
    //         </div>
    //       </div>
    //     ))}
    //   </div>

    //   {retailers.length === 0 && !loading && (
    //     <div className="text-center py-12">
    //       <Store className="w-16 h-16 text-gray-400 mx-auto mb-4" />
    //       <p className="text-gray-500 text-lg">
    //         No retailers found in your area
    //       </p>
    //     </div>
    //   )}
    // </div>
    <div className="max-w-7xl mx-auto ">
      {/* Error Alert */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {/* Retailers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {retailers.map((retailer) => (
          <div
            key={retailer.id}
            onClick={() => handleRetailerClick(retailer.id, retailer.email)}
            className="group bg-white border border-gray-100 rounded-lg hover:shadow-md transition-all duration-200 cursor-pointer"
          >
            {/* Card Header */}
            <div className="p-5 border-b border-gray-50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center flex-shrink-0">
                  <Store className="w-5 h-5 text-purple-600" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-gray-900 truncate">
                    {retailer.email}
                  </h3>
                  <span className="text-xs text-gray-500">
                    {retailer.distance?.toFixed(1)}km away
                  </span>
                </div>
              </div>
            </div>

            {/* Card Body */}
            <div className="p-5">
              <div className="flex items-start gap-3 mb-4">
                <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <p className="text-sm text-gray-600 line-clamp-2">
                  {retailer.address}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between mt-4">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-purple-50 text-purple-700">
                  Open Now
                </span>

                <button
                  onClick={(e) => handleGetDirections(e, retailer.address)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-md transition-colors"
                >
                  <Navigation className="w-4 h-4" />
                  Get Directions
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {retailers.length === 0 && !loading && (
        <div className="mt-12 text-center py-12 px-4 bg-white rounded-lg border border-gray-100">
          <div className="w-16 h-16 rounded-full bg-purple-50 flex items-center justify-center mx-auto mb-4">
            <Store className="w-8 h-8 text-purple-300" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">
            No Retailers Found
          </h3>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            No retailers are currently available in your area. Please try
            expanding your search range.
          </p>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, index) => (
            <div
              key={index}
              className="bg-white border border-gray-100 rounded-lg p-5 animate-pulse"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gray-100" />
                <div className="flex-1">
                  <div className="h-4 bg-gray-100 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2 mt-2" />
                </div>
              </div>
              <div className="h-4 bg-gray-100 rounded w-full mb-3" />
              <div className="h-4 bg-gray-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NearbyProducts;
