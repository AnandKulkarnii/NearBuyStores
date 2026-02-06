import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import {
  Mail,
  Lock,
  MapPin,
  UserCircle,
  Package,
  ArrowRight,
  Phone,
} from "lucide-react";

// Constants
const DEFAULT_POSITION = { lat: 28.6139, lng: 77.209 };
const MAPS_API_URL = "https://maps.googleapis.com/maps/api/js";
const API_KEY = "AIzaSyCNzv5dm49jPvCNrgaf0G8SUbQVodDJh0w";

function Signup() {
  const navigate = useNavigate();

  // Form state
  const [formData, setFormData] = useState({
    email: "",
    phoneNumber: "",
    password: "",
    address: "",
    role: "CUSTOMER",
    type: "ELEC",
  });

  // Map state
  const [mapState, setMapState] = useState({
    map: null,
    marker: null,
    isLoaded: false,
  });

  // Error state
  const [errors, setErrors] = useState({
    general: "",
    location: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const getUserLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by your browser"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        reject,
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0,
        }
      );
    });
  }, []);

  const reverseGeocode = useCallback(async (lat, lng) => {
    if (!window.google) return null;

    const geocoder = new window.google.maps.Geocoder();
    try {
      const response = await new Promise((resolve, reject) => {
        geocoder.geocode({ location: { lat, lng } }, (results, status) => {
          status === "OK" ? resolve(results) : reject(status);
        });
      });

      if (response?.[0]) {
        const formattedAddress = response[0].formatted_address;
        setFormData((prev) => ({ ...prev, address: formattedAddress }));
        return formattedAddress;
      }
    } catch (error) {
      console.error("Error reverse geocoding:", error);
      return null;
    }
  }, []);

  const createDraggableMarker = useCallback(
    (mapInstance, position) => {
      const { marker } = mapState;
      if (marker) marker.setMap(null);

      const newMarker = new window.google.maps.Marker({
        map: mapInstance,
        position,
        draggable: true,
        animation: window.google.maps.Animation.DROP,
      });

      newMarker.addListener("dragend", async () => {
        const newPosition = newMarker.getPosition();
        if (newPosition) {
          await reverseGeocode(newPosition.lat(), newPosition.lng());
          mapInstance.panTo(newPosition);
        }
      });

      setMapState((prev) => ({ ...prev, marker: newMarker }));
      return newMarker;
    },
    [mapState, reverseGeocode]
  );

  const initMap = useCallback(async () => {
    try {
      // Wait for Google Maps to be loaded
      if (!window.google || !window.google.maps) {
        console.warn("Google Maps not loaded yet");
        return;
      }

      const mapElement = document.getElementById("map");
      if (!mapElement) {
        console.warn("Map element not found");
        return;
      }

      let initialPosition = DEFAULT_POSITION;
      let initialZoom = 5;

      try {
        initialPosition = await getUserLocation();
        initialZoom = 15;
        setErrors((prev) => ({ ...prev, location: "" }));
      } catch (err) {
        console.warn("Error getting location:", err);
        setErrors((prev) => ({
          ...prev,
          location: "Could not access your location. Showing default view.",
        }));
      }

      // Create map instance with error handling
      let mapInstance;
      try {
        mapInstance = new window.google.maps.Map(mapElement, {
          center: initialPosition,
          zoom: initialZoom,
          mapTypeControl: true,
          streetViewControl: true,
          fullscreenControl: true,
        });
      } catch (error) {
        console.error("Error creating map instance:", error);
        setErrors((prev) => ({
          ...prev,
          location: "Error creating map. Please refresh the page.",
        }));
        return;
      }

      setMapState((prev) => ({ ...prev, map: mapInstance }));

      // Create marker with error handling
      try {
        createDraggableMarker(mapInstance, initialPosition);
        await reverseGeocode(initialPosition.lat, initialPosition.lng);
      } catch (error) {
        console.error("Error creating marker:", error);
      }

      // Initialize Places Autocomplete with error handling
      try {
        const addressInput = document.getElementById("address");
        if (addressInput) {
          const autocomplete = new window.google.maps.places.Autocomplete(
            addressInput,
            {
              types: ["address"],
              componentRestrictions: { country: "in" },
            }
          );

          autocomplete.addListener("place_changed", () => {
            const place = autocomplete.getPlace();
            if (place.geometry) {
              setFormData((prev) => ({
                ...prev,
                address: place.formatted_address || "",
              }));
              mapInstance.setCenter(place.geometry.location);
              mapInstance.setZoom(15);
              createDraggableMarker(mapInstance, place.geometry.location);
            }
          });
        }
      } catch (error) {
        console.error("Error initializing Places Autocomplete:", error);
      }

      // Add click listener with error handling
      try {
        mapInstance.addListener("click", async (e) => {
          const clickedPosition = e.latLng;
          createDraggableMarker(mapInstance, clickedPosition);
          await reverseGeocode(clickedPosition.lat(), clickedPosition.lng());
        });
      } catch (error) {
        console.error("Error adding map click listener:", error);
      }
    } catch (error) {
      console.error("Error initializing map:", error);
      setErrors((prev) => ({
        ...prev,
        location: "Error loading map. Please try again later.",
      }));
    }
  }, [createDraggableMarker, getUserLocation, reverseGeocode]);

  useEffect(() => {
    let scriptElement = null;

    const loadGoogleMaps = () => {
      // Check if script already exists
      const existingScript = document.querySelector(
        `script[src^="${MAPS_API_URL}"]`
      );
      if (existingScript) {
        console.log("Google Maps script already exists");
        return;
      }

      scriptElement = document.createElement("script");
      scriptElement.src = `${MAPS_API_URL}?key=${API_KEY}&libraries=places`;
      scriptElement.async = true;
      scriptElement.defer = true;

      scriptElement.onload = () => {
        console.log("Google Maps loaded successfully");
        // Add a small delay to ensure Google Maps is fully initialized
        setTimeout(() => {
          initMap();
          setMapState((prev) => ({ ...prev, isLoaded: true }));
        }, 100);
      };

      scriptElement.onerror = (error) => {
        console.error("Error loading Google Maps:", error);
        setErrors((prev) => ({
          ...prev,
          location: "Failed to load Google Maps. Please try again.",
        }));
        setMapState((prev) => ({ ...prev, isLoaded: false }));
      };

      document.head.appendChild(scriptElement);
    };

    loadGoogleMaps();

    return () => {
      if (scriptElement && document.head.contains(scriptElement)) {
        document.head.removeChild(scriptElement);
      }
    };
  }, [initMap]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:3000/api/auth/signup", formData);
      navigate("/login");
    } catch (err) {
      setErrors((prev) => ({ ...prev, general: "Error signing up" }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Create your account
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-blue-600 hover:text-blue-500 inline-flex items-center"
          >
            Login here
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {errors.general && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded relative">
              {errors.general}
            </div>
          )}

          {errors.location && (
            <div className="mb-4 bg-yellow-50 border border-yellow-200 text-yellow-600 px-4 py-3 rounded relative">
              {errors.location}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Email address
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                  required
                  className="appearance-none block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="phoneNumber"
                className="block text-sm font-medium text-gray-700"
              >
                Phone Number
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="phoneNumber"
                  name="phoneNumber"
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  placeholder="Enter your phone number"
                  required
                  className="appearance-none block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Password
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter your password"
                  required
                  className="appearance-none block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="address"
                className="block text-sm font-medium text-gray-700"
              >
                Address
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="address"
                  name="address"
                  type="text"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Enter address with pincode"
                  required
                  className="appearance-none block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            <div className="mt-4">
              <div
                id="map"
                className="w-full h-64 rounded-lg border border-gray-300"
              ></div>
            </div>

            <div>
              <label
                htmlFor="role"
                className="block text-sm font-medium text-gray-700"
              >
                Role
              </label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserCircle className="h-5 w-5 text-gray-400" />
                </div>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="appearance-none block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="CUSTOMER">Customer</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
            </div>

            {formData.role && (
              <div>
                <label
                  htmlFor="type"
                  className="block text-sm font-medium text-gray-700"
                >
                  Type
                </label>
                <div className="mt-1 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Package className="h-5 w-5 text-gray-400" />
                  </div>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="appearance-none block w-full pl-10 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="ELEC">ELECTRONICS</option>
                    <option value="MOBILE">MOBILE</option>
                    <option value="SPORT">SPORTS</option>
                  </select>
                </div>
              </div>
            )}

            <div>
              <button
                type="submit"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-black-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Sign up
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Signup;
