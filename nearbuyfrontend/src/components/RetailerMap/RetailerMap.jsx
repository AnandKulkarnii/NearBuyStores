import { useEffect, useState } from "react";
import axios from "axios";
import { MapPin, Map } from "lucide-react";

const RetailerMap = () => {
  const [retailers, setRetailers] = useState([]);
  const [map, setMap] = useState(null);
  const [error, setError] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [searchRadius, setSearchRadius] = useState(null);
  const [isMapVisible, setIsMapVisible] = useState(false);
  const [isScriptLoaded, setIsScriptLoaded] = useState(false);

  // Get user's location first
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: parseFloat(
              localStorage.getItem("lat") || position.coords.latitude
            ),
            lng: parseFloat(
              localStorage.getItem("lng") || position.coords.longitude
            ),
          };
          setUserLocation(location);
        },
        (error) => {
          setError("Please enable location services to find nearby retailers");
        }
      );
    } else {
      setError("Geolocation is not supported by your browser");
    }
  }, []);

  // Load Google Maps script
  useEffect(() => {
    if (!window.google && !isScriptLoaded && searchRadius) {
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=AIzaSyCNzv5dm49jPvCNrgaf0G8SUbQVodDJh0w`;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        setIsScriptLoaded(true);
      };
      document.head.appendChild(script);
    }
  }, [searchRadius, isScriptLoaded]);

  // Initialize map and fetch retailers
  useEffect(() => {
    if (!userLocation || !searchRadius || !isScriptLoaded) return;

    const mapDiv = document.getElementById("retailer-map");
    if (!mapDiv) return;

    const initMap = () => {
      const mapInstance = new window.google.maps.Map(mapDiv, {
        zoom: 12,
        center: userLocation,
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }],
          },
        ],
      });

      setMap(mapInstance);

      // Add user marker
      new window.google.maps.Marker({
        position: userLocation,
        map: mapInstance,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: "#4285F4",
          fillOpacity: 1,
          strokeWeight: 2,
          strokeColor: "#FFFFFF",
        },
        title: "Your Location",
      });
    };

    // Fetch retailers data
    const fetchRetailers = async () => {
      try {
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
        setIsMapVisible(true);
        // Initialize map after data is fetched
        initMap();
      } catch (err) {
        setError("Failed to fetch retailers");
      }
    };

    fetchRetailers();
  }, [userLocation, searchRadius, isScriptLoaded]);

  // Add markers when retailers data and map are available
  useEffect(() => {
    if (!map || !retailers.length) return;

    // Create info window instance
    const infoWindow = new window.google.maps.InfoWindow();

    // Add markers for each retailer
    retailers.forEach((retailer) => {
      const marker = new window.google.maps.Marker({
        position: {
          lat: parseFloat(retailer.lat),
          lng: parseFloat(retailer.lng),
        },
        map: map,
        title: retailer.email,
        icon: {
          url: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
        },
      });

      // Add click listener to marker
      marker.addListener("click", () => {
        const content = `
          <div class="p-4">
            <h3 class="font-semibold">${retailer.email}</h3>
            <p class="text-gray-600">${retailer.address}</p>
            <p class="text-gray-600">Type: ${retailer.type}</p>
            <a href="https://www.google.com/maps/dir/?api=1&destination=${retailer.lat},${retailer.lng}" 
               target="_blank" 
               class="text-blue-500 hover:text-blue-700"
            >
              Get Directions
            </a>
          </div>
        `;
        infoWindow.setContent(content);
        infoWindow.open(map, marker);
      });
    });

    // Fit bounds to show all markers
    const bounds = new window.google.maps.LatLngBounds();
    bounds.extend(userLocation); // Include user location in bounds
    retailers.forEach((retailer) => {
      bounds.extend({
        lat: parseFloat(retailer.lat),
        lng: parseFloat(retailer.lng),
      });
    });
    map.fitBounds(bounds);
  }, [map, retailers, userLocation]);

  const handleRadiusChange = (event) => {
    setMap(null); // Reset map when radius changes
    setIsMapVisible(false); // Hide map while loading new data
    setSearchRadius(parseInt(event.target.value));
  };

  return (
    // <div className="space-y-4">
    //   {/* Radius Selector */}
    //   <div className="bg-white p-4 rounded-lg shadow-sm">
    //     <div className="flex items-center gap-2 mb-2">
    //       <MapPin className="w-5 h-5 text-blue-500" />
    //       <h3 className="font-semibold text-gray-800">Select Search Radius</h3>
    //     </div>
    //     <select
    //       value={searchRadius || ""}
    //       onChange={handleRadiusChange}
    //       className="w-full p-2 border rounded-md bg-white text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
    //     >
    //       <option value="">Select radius</option>
    //       <option value="25">25 kilometers</option>
    //       <option value="50">50 kilometers</option>
    //       <option value="100">100 kilometers</option>
    //     </select>
    //   </div>

    //   {/* Error Message */}
    //   {error && (
    //     <div className="bg-red-100 text-red-700 px-4 py-2 rounded-md">
    //       {error}
    //     </div>
    //   )}

    //   {/* Map Container */}
    //   <div
    //     className={`w-full h-[600px] relative rounded-lg overflow-hidden shadow-lg ${
    //       !isMapVisible ? "hidden" : ""
    //     }`}
    //   >
    //     <div id="retailer-map" className="w-full h-full" />
    //   </div>

    //   {/* No Radius Selected Message */}
    //   {!searchRadius && (
    //     <div className="text-center py-8 bg-gray-50 rounded-lg">
    //       <p className="text-gray-600">
    //         Please select a search radius to view the map
    //       </p>
    //     </div>
    //   )}
    // </div>
    <div className="space-y-5">
      {/* Radius Selector Card */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
            <MapPin className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900">Search Area</h3>
            <p className="text-sm text-gray-500">
              Select your preferred search radius
            </p>
          </div>
        </div>

        <select
          value={searchRadius || ""}
          onChange={handleRadiusChange}
          className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
        >
          <option value="">Select radius</option>
          <option value="25">25 kilometers</option>
          <option value="50">50 kilometers</option>
          <option value="100">100 kilometers</option>
        </select>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Map Section */}
      {!searchRadius ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-50 flex items-center justify-center">
            <Map className="w-8 h-8 text-purple-300" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Select Search Radius
          </h3>
          <p className="text-sm text-gray-500 max-w-md mx-auto">
            Please select a search radius above to view available retailers on
            the map
          </p>
        </div>
      ) : (
        <div
          className={`rounded-xl overflow-hidden ${
            !isMapVisible ? "hidden" : ""
          }`}
        >
          {/* Map Container */}
          <div className="relative w-full h-[600px] lg:h-[700px] shadow-sm">
            <div
              id="retailer-map"
              className="absolute inset-0 w-full h-full rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default RetailerMap;
