import { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import ProductRequestForm from "../Product/ProductRequestForm";
import CreatePost from "../posts/CreatePost";
import PostsFeed from "../posts/PostsFeed";
import { AdDisplay } from "../Admin/AdForm";
import ChatComponentCustomer from "../Chat/ChatComponentCustomer";
import {
  Home,
  MessageCircle,
  UserSquare,
  PlusCircle,
  ShoppingBag,
  Bell,
  Menu,
  LogOut,
  Gift,
  Edit2,
  X,
  Map,
  Store,
  MapPin,
  ChevronDown,
  User,
  MessageSquare,
  Tag,
  Edit,
  Search,
} from "lucide-react";
import RetailerMap from "../RetailerMap/RetailerMap";
import { useNavigate, useSearchParams } from "react-router-dom";
import NearbyProducts from "../Customer/NearbyProducts";

// Request Update Modal Component
const RequestUpdateModal = ({ request, onUpdate, onClose }) => {
  const [productName, setProductName] = useState(request?.product?.name || "");
  const [expectedPrice, setExpectedPrice] = useState(
    request?.expectedPrice || ""
  );
  const [error, setError] = useState("");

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

  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdate(request.id, {
      productName,
      expectedPrice: parseInt(expectedPrice),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-25 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white w-full max-w-md rounded-xl shadow-lg p-6 border border-gray-100">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
                <Edit className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">
                Update Request
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-500 rounded-full hover:bg-gray-50 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Error message */}
          {/* {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {error}
            </div>
          )} */}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name
              </label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
                placeholder="Enter product name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Expected Price
              </label>
              <input
                type="text"
                value={expectedPrice}
                onChange={handlePriceChange}
                className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-colors"
                placeholder="Enter expected price"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2.5 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-colors"
                disabled={!!error}
              >
                Update
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Main CustomerDashboard Component
function CustomerDashboard() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState(null);
  // const [activeTab, setActiveTab] = useState("nearbyPosts");
  const [expandedRetailerId, setExpandedRetailerId] = useState(null);
  const [coupons, setCoupons] = useState([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [editingRequest, setEditingRequest] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "nearbyPosts";
  const navigate = useNavigate();

  const handleUpdateRequest = async (requestId, updateData) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `http://localhost:3000/api/requests/${requestId}`,
        updateData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setRequests((prevRequests) =>
        prevRequests.map((request) =>
          request.id === requestId ? response.data.updatedRequest : request
        )
      );

      setError(null);
    } catch (error) {
      setError("Failed to update request");
      console.error("Error updating request:", error);
    }
  };

  const toggleRetailerDropdown = (retailerId) => {
    setExpandedRetailerId((prevId) =>
      prevId === retailerId ? null : retailerId
    );
  };

  const handleDeleteRequest = async (requestId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:3000/api/requests/${requestId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRequests((prevRequests) =>
        prevRequests.filter((request) => request.id !== requestId)
      );
    } catch (error) {
      setError("Failed to delete request");
    }
  };
  const handleTabChange = (tab) => {
    setSearchParams({ tab });
    setIsMobileMenuOpen(false);
  };
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");

        // Fetch requests
        if (activeTab === "requests") {
          const requestsResponse = await axios.get(
            "http://localhost:3000/api/requests/customer",
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          setRequests(requestsResponse.data);
        }

        // Fetch coupons
        if (activeTab === "coupons") {
          const couponsResponse = await axios.get(
            "http://localhost:3000/api/posts/coupons",
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          setCoupons(couponsResponse.data);
        }
      } catch (err) {
        setError("No Post Found");
      }
    };

    fetchData();
  }, [activeTab]);

  useEffect(() => {
    const socket = io("http://localhost:3000", {
      auth: {
        token: localStorage.getItem("token"),
      },
    });

    socket.on("requestCreated", (newRequest) => {
      setRequests((prevRequests) => [...prevRequests, newRequest]);
    });

    socket.on("requestUpdated", (updatedRequest) => {
      setRequests((prevRequests) =>
        prevRequests.map((req) =>
          req.id === updatedRequest.id ? updatedRequest : req
        )
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);
  const [searchQuery, setSearchQuery] = useState("");

  const renderCoupons = () => (
    // <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    //   {coupons.length === 0 ? (
    //     <div className="col-span-full text-center py-10">
    //       <Gift className="w-16 h-16 text-gray-400 mx-auto mb-4" />
    //       <h3 className="text-xl font-medium text-gray-700 mb-2">
    //         No Coupons Yet
    //       </h3>
    //       <p className="text-gray-500">
    //         Get more likes on your posts to earn coupons from retailers!
    //       </p>
    //     </div>
    //   ) : (
    //     coupons.map((coupon) => (
    //       <div
    //         key={coupon.id}
    //         className="bg-white rounded-xl shadow-lg overflow-hidden"
    //       >
    //         <div className="p-6 border-b border-gray-100">
    //           <div className="flex justify-between items-center mb-4">
    //             <h3 className="text-lg font-semibold text-gray-800">
    //               {coupon.code}
    //             </h3>
    //             <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
    //               {coupon.discount}% OFF
    //             </span>
    //           </div>
    //           <p className="text-gray-600 text-sm mb-2">
    //             Valid at: {coupon.retailer.email}
    //           </p>
    //           <p className="text-gray-500 text-sm">
    //             Expires: {new Date(coupon.expiresAt).toLocaleDateString()}
    //           </p>
    //         </div>
    //         <div className="p-4 bg-gray-50">
    //           <p className="text-sm text-gray-600">
    //             For post: {coupon.post.description.substring(0, 100)}...
    //           </p>
    //         </div>
    //       </div>
    //     ))
    //   )}
    // </div>
    <div className="max-w-7xl mx-auto">
      {/* Coupons Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {coupons.length === 0 ? (
          <div className="col-span-full">
            <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-50 flex items-center justify-center">
                <Gift className="w-8 h-8 text-purple-300" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No Coupons Yet
              </h3>
              <p className="text-sm text-gray-500 max-w-md mx-auto">
                Get more likes on your posts to earn coupons from retailers!
              </p>
            </div>
          </div>
        ) : (
          coupons.map((coupon) => (
            <div
              key={coupon.id}
              className="group bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-200"
            >
              {/* Coupon Header */}
              <div className="p-6">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Tag className="w-4 h-4 text-purple-600" />
                      <h3 className="font-medium text-gray-900">
                        {coupon.code}
                      </h3>
                    </div>
                    <span className="inline-flex items-center px-2.5 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium">
                      {coupon.discount}% OFF
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center flex-shrink-0">
                    <Store className="w-5 h-5 text-purple-600" />
                  </div>
                </div>

                {/* Retailer Info */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Valid at:</span>
                    <span className="text-sm font-medium text-gray-900 truncate">
                      {coupon.retailer.email}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">Expires:</span>
                    <span className="text-sm font-medium text-gray-900">
                      {new Date(coupon.expiresAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Post Info */}
              <div className="p-4 bg-gray-50 border-t border-gray-100">
                <div className="flex items-start gap-2">
                  <MessageSquare className="w-4 h-4 text-gray-400 mt-0.5" />
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {coupon.post.description}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    // <div className="flex h-screen bg-white">
    //   {/* Mobile Menu Button */}
    //   <button
    //     className="lg:hidden fixed top-4 left-4 z-50 p-2"
    //     onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
    //   >
    //     <Menu size={24} />
    //   </button>

    //   {/* Sidebar */}
    //   <div
    //     className={`
    //     fixed lg:static inset-y-0 left-0 z-40
    //     transform ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
    //     lg:translate-x-0 transition-transform duration-300 ease-in-out
    //     w-[240px] bg-white border-r border-gray-200
    //   `}
    //   >
    //     <div className="flex flex-col h-full py-4">
    //       <div className="px-6 mb-8">
    //         <h1 className="text-xl font-bold">Customer Dashboard</h1>
    //       </div>

    //       <nav className="flex-1 px-2">
    //         <button
    //          onClick={() => handleTabChange("nearbyPosts")}
    //           className={`w-full flex items-center px-4 py-3 mb-1 rounded-lg ${
    //             activeTab === "nearbyPosts" ? "font-bold" : ""
    //           }`}
    //         >
    //           <Home className="w-6 h-6 mr-4" />
    //           <span>Nearby Posts</span>
    //         </button>

    //         <button
    //           onClick={() => handleTabChange("nearbyRetailers")}
    //           className={`w-full flex items-center px-4 py-3 mb-1 rounded-lg ${
    //             activeTab === "nearbyRetailers" ? "font-bold" : ""
    //           }`}
    //         >
    //           <Map className="w-6 h-6 mr-4" />
    //           <span>Nearby Retailers</span>
    //         </button>

    //         <button
    //           onClick={() => handleTabChange("nearbyProducts")}
    //           className={`w-full flex items-center px-4 py-3 mb-1 rounded-lg ${
    //             activeTab === "nearbyProducts" ? "font-bold" : ""
    //           }`}
    //         >
    //           <Store className="w-6 h-6 mr-4" />
    //           <span>Nearby Products</span>
    //         </button>

    //         <button
    //           onClick={() => handleTabChange("my-posts")}
    //           className={`w-full flex items-center px-4 py-3 mb-1 rounded-lg ${
    //             activeTab === "my-posts" ? "font-bold" : ""
    //           }`}
    //         >
    //           <UserSquare className="w-6 h-6 mr-4" />
    //           <span>My Posts</span>
    //         </button>

    //         <button
    //           onClick={() => handleTabChange("requestProduct")}
    //           className={`w-full flex items-center px-4 py-3 mb-1 rounded-lg ${
    //             activeTab === "requestProduct" ? "font-bold" : ""
    //           }`}
    //         >
    //           <ShoppingBag className="w-6 h-6 mr-4" />
    //           <span>Request Product</span>
    //         </button>

    //         <button
    //           onClick={() => handleTabChange("requests")}
    //           className={`w-full flex items-center px-4 py-3 mb-1 rounded-lg ${
    //             activeTab === "requests" ? "font-bold" : ""
    //           }`}
    //         >
    //           <MessageCircle className="w-6 h-6 mr-4" />
    //           <span>Requests</span>
    //         </button>

    //         <button
    //           onClick={() => handleTabChange("createPost")}
    //           className={`w-full flex items-center px-4 py-3 mb-1 rounded-lg ${
    //             activeTab === "createPost" ? "font-bold" : ""
    //           }`}
    //         >
    //           <PlusCircle className="w-6 h-6 mr-4" />
    //           <span>Create Post</span>
    //         </button>

    //         <button
    //           onClick={() => handleTabChange("ads")}
    //           className={`w-full flex items-center px-4 py-3 mb-1 rounded-lg ${
    //             activeTab === "ads" ? "font-bold" : ""
    //           }`}
    //         >
    //           <Bell className="w-6 h-6 mr-4" />
    //           <span>Ads</span>
    //         </button>

    //         <button
    //           onClick={() => handleTabChange("coupons")}
    //           className={`w-full flex items-center px-4 py-3 mb-1 rounded-lg ${
    //             activeTab === "coupons" ? "font-bold" : ""
    //           }`}
    //         >
    //           <Gift className="w-6 h-6 mr-4" />
    //           <span>My Coupons</span>
    //         </button>

    //         <button
    //           onClick={() => {
    //             navigate("/logout");
    //           }}
    //           className="w-full flex items-center px-4 py-3 mb-1 rounded-lg hover:bg-gray-100"
    //         >
    //           <LogOut className="w-6 h-6 mr-4" />
    //           <span>Logout</span>
    //         </button>
    //       </nav>
    //     </div>
    //   </div>

    //   {/* Main Content */}
    //   <div className="flex-1 overflow-y-auto">
    //     <div className="max-w-6xl mx-auto  pt-20 pb-6 px-4">
    //       {error && <p className="text-red-500 mb-4">{error}</p>}

    //       {activeTab === "nearbyPosts" && <PostsFeed />}

    //       {activeTab === "nearbyProducts" && <NearbyProducts />}

    //       {activeTab === "my-posts" && (
    //         <div className="">
    //           <PostsFeed userOnly={true} />
    //         </div>
    //       )}

    //       {activeTab === "requestProduct" && <ProductRequestForm />}

    // {activeTab === "requests" && (
    //   <>
    //   {requests.length === 0 ? (
    //     <div className="col-span-full text-center py-10">
    //       <Gift className="w-16 h-16 text-gray-400 mx-auto mb-4" />
    //       <h3 className="text-xl font-medium text-gray-700 mb-2">
    //         No Requests Yet
    //       </h3>
    //       <p className="text-gray-500">
    //         Get more requests on your posts to earn coupons from retailers!
    //       </p>
    //     </div>
    //   ): (
    //   <div className="space-y-8">
    //     {requests.map((request) => (
    //       <div key={request.id} className="bg-white rounded-lg shadow-lg">
    //         <div className="flex flex-col lg:flex-row">
    //           <div className="w-full lg:w-80 h-48 lg:h-96">
    //             <img
    //               src={`http://localhost:3000${request?.product?.image}`}
    //               alt={request?.product?.name}
    //               className="w-full h-full object-cover"
    //             />
    //           </div>

    //           <div className="flex-1 p-4 lg:p-8">
    //             <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6">
    //             <h2 className="text-2xl font-semibold text-gray-800">
    //                   {request?.product?.name}
    //                 </h2>
    //               <div className = "flex gap-4">
    //                 <span
    //                   className={`px-4 py-2 rounded-lg text-base font-medium ${
    //                     request.status === "pending"
    //                       ? "bg-yellow-100 text-yellow-800"
    //                       : request.status === "accepted"
    //                       ? "bg-green-100 text-green-800"
    //                       : "bg-red-100 text-red-800"
    //                   }`}
    //                 >
    //                   {request.status}
    //                 </span>
    //                 <button
    //                   onClick={() => setEditingRequest(request)}
    //                   className="p-2 text-blue-600 hover:text-blue-800"
    //                 >
    //                   <Edit2 className="w-5 h-5" />
    //                 </button>
    //                 <button
    //                   onClick={() => handleDeleteRequest(request.id)}
    //                   className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
    //                 >
    //                   Delete
    //                 </button>
    //               </div>
    //             </div>

    //             {request.retailerRequests.length > 0 && (
    //               <div className="h-48 lg:h-64 overflow-y-auto pr-2">
    //                 {request.retailerRequests
    //                   .filter(
    //                     (retailerRequest) =>
    //                       retailerRequest.status === "accepted"
    //                   )
    //                   .map((retailerRequest) => (
    //                     <div
    //                       key={retailerRequest.id}
    //                       className="bg-gray-50 rounded-lg p-4 lg:p-6 mb-4"
    //                     >
    //                       <div
    //                         className="flex items-center justify-between cursor-pointer"
    //                         onClick={() =>
    //                           toggleRetailerDropdown(retailerRequest.id)
    //                         }
    //                       >
    //                         <div>
    //                           <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
    //                             <div className="space-y-2">
    //                               <p className="font-medium text-gray-700">
    //                                 {retailerRequest?.retailer?.email}
    //                               </p>
    //                               {/*<p className="text-sm text-gray-500">
    //                                 Status: {retailerRequest.status}
    //                               </p> */}
    //                             </div>
    //                             <button
    //                               onClick={(e) => {
    //                                 e.stopPropagation();
    //                                 const url = `https://www.google.com/maps/dir/?api=1&destination=${request.lat},${request.lng}`;
    //                                 window.open(url, "_blank");
    //                               }}
    //                               className="w-3/4 lg:w-auto px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
    //                             >
    //                               <MapPin className="w-4 h-4" />
    //                               Get Directions
    //                             </button>
    //                           </div>
    //                           <p className="text-base text-gray-500 mt-6">
    //                             Address: {retailerRequest.retailer.address}
    //                           </p>

    //                           {/*<p className="text-base text-gray-500">
    //                             Status: {retailerRequest.status}
    //                           </p> */}
    //                         </div>

    //                         <span className="text-blue-500 text-xl">
    //                           {expandedRetailerId === retailerRequest.id
    //                             ? "▲"
    //                             : "▼"}
    //                         </span>
    //                       </div>
    //                     </div>
    //                   ))}
    //               </div>
    //             )}
    //           </div>
    //           {editingRequest && (
    //             <RequestUpdateModal
    //               request={editingRequest}
    //               onUpdate={handleUpdateRequest}
    //               onClose={() => setEditingRequest(null)}
    //             />
    //           )}
    //         </div>

    //         {request.retailerRequests
    //           .filter(
    //             (retailerRequest) => retailerRequest.status === "accepted"
    //           )
    //           .map(
    //             (retailerRequest) =>
    //               expandedRetailerId === retailerRequest.id && (
    //                 <div
    //                   key={`expanded-${retailerRequest.id}`}
    //                   className="border-t border-gray-200"
    //                 >
    //                   <div className="mt-4 border-t border-gray-200 pt-4">
    //                     {request.status === "accepted" && (
    //                       <div className="h-64 lg:h-auto">
    //                         <ChatComponentCustomer
    //                           requestId={request.id}
    //                           retailerRequestId={retailerRequest.id}
    //                         />
    //                       </div>
    //                     )}

    //                   </div>
    //                 </div>
    //               )
    //           )}
    //       </div>
    //     ))}
    //   </div>
    //   )}
    //   </>
    // )}
    //       {activeTab === "createPost" && <CreatePost />}
    //       {activeTab === "ads" && <AdDisplay />}
    //       {activeTab === "coupons" && renderCoupons()}
    //       {activeTab === "nearbyRetailers" ? (
    //         <div className="h-screen w-full">
    //           <RetailerMap />
    //         </div>
    //       ) : null}
    //     </div>
    //   </div>

    //   {editingRequest && (
    //     <RequestUpdateModal
    //       request={editingRequest}
    //       onUpdate={handleUpdateRequest}
    //       onClose={() => setEditingRequest(null)}
    //     />
    //   )}
    // </div>
    <div className="flex h-screen bg-gray-50">
      {/* Mobile Menu Button */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-gray-800/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Menu Button */}
      <button
        className="lg:hidden absolute bottom-6 right-4 z-50 p-2 bg-white rounded-lg shadow-sm hover:bg-gray-50"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      >
        {isMobileMenuOpen ? (
          <X className="w-6 h-6 text-gray-700" />
        ) : (
          <Menu className="w-6 h-6 text-gray-700" />
        )}
      </button>

      {/* Sidebar */}
      <div
        className={`
        fixed lg:static inset-y-0 left-0 z-40
        transform ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"} 
        lg:translate-x-0 transition-transform duration-300 ease-in-out
        w-64 bg-white shadow-sm flex flex-col h-full
      `}
      >
        {/* Profile Section */}
        <div className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              {/* <img
                src="/api/placeholder/32/32"
                alt="Profile"
                className="w-8 h-8 rounded-full"
              /> */}
              <User className="w-5 h-5 text-teal-600" />
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-gray-900">
                Customer Dashboard
              </span>
              <span className="text-xs text-gray-500">Online</span>
            </div>
            {/* <button className="ml-auto">
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button> */}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <div className="space-y-0.5">
            {[
              { id: "nearbyPosts", icon: Home, label: "Home" },
              { id: "nearbyRetailers", icon: Map, label: "Nearby Retailers" },
              { id: "nearbyProducts", icon: Store, label: "Products" },
              { id: "my-posts", icon: UserSquare, label: "My Posts" },
              {
                id: "requestProduct",
                icon: ShoppingBag,
                label: "Request Product",
              },
              { id: "requests", icon: MessageCircle, label: "Requests" },
              { id: "createPost", icon: PlusCircle, label: "Create Post" },
              { id: "ads", icon: Bell, label: "Near Offers" },
              { id: "coupons", icon: Gift, label: "My Coupons" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => handleTabChange(item.id)}
                className={`
                w-full flex items-center gap-2.5 px-3 py-2 text-sm rounded-md
                transition-colors duration-150 ease-in-out
                ${
                  activeTab === item.id
                    ? "bg-purple-50 text-purple-900 font-medium"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }
              `}
              >
                <item.icon
                  className={`flex-shrink-0 w-5 h-5 ${
                    activeTab === item.id ? "text-purple-600" : "text-gray-400"
                  }`}
                />
                <span>{item.label}</span>
                {/* {item.id === "ads" && (
                  <span className="ml-auto flex items-center justify-center w-5 h-5 text-xs font-medium bg-purple-100 text-purple-600 rounded-full">
                    2
                  </span>
                )} */}
              </button>
            ))}
          </div>
        </nav>

        {/* Footer Section */}
        <div className="p-4 mt-auto">
          <div className="bg-purple-100 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-purple-200 rounded-lg flex items-center justify-center">
                <span className="text-purple-700 font-medium">N</span>
              </div>
              <span className="text-sm font-medium text-purple-900">
                NearBuyBuddy
              </span>
            </div>
            <p className="text-xs text-purple-700 mb-3">
              New members will gain access to send prduct requests
            </p>
            {/* <button className="w-full bg-white text-sm font-medium text-purple-600 py-1.5 rounded-md hover:bg-purple-50 transition-colors duration-150">
              + Invite people
            </button> */}
          </div>

          {/* Logout Button */}
          <button
            onClick={() => navigate("/logout")}
            className="w-full flex items-center gap-2 px-3 py-2 mt-2 text-sm text-gray-600 rounded-md hover:bg-gray-50 hover:text-gray-900 transition-colors duration-150 ease-in-out"
          >
            <LogOut className="flex-shrink-0 w-5 h-5 text-gray-400" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-gray-900">
              {activeTab === "nearbyPosts" && "Home"}
              {activeTab === "nearbyRetailers" && "Nearby Retailers"}
              {activeTab === "nearbyProducts" && "Nearby Products"}
              {activeTab === "my-posts" && "My Posts"}
              {activeTab === "requestProduct" && "Request Product"}
              {activeTab === "requests" && (
                <div className="space-y-3">
                  {/* Header with Search and Filter */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                    <h2 className="text-2xl font-medium text-gray-900">
                      Requests
                    </h2>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
                      <div className="relative flex-1 sm:flex-none">
                        <input
                          type="text"
                          placeholder="Search requests..."
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                          }}
                          className="w-full sm:w-56 pl-8 pr-3 py-1.5 text-sm bg-white rounded-lg border border-gray-200 focus:outline-none focus:ring-1 focus:ring-gray-200 placeholder-gray-400"
                        />
                        <Search className="w-4 h-4 text-gray-400 absolute left-2.5 top-1/2 transform -translate-y-1/2" />
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {activeTab === "createPost" && "Create Post"}
              {activeTab === "ads" && "Notifications"}
              {activeTab === "coupons" && "My Coupons"}
            </h1>
          </div>

          {/* Error Alert */}
          {/* {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )} */}

          {/* Main Content Area */}
          <div className="space-y-6">
            {/* Render Different Tab Contents */}
            {activeTab === "nearbyPosts" && (
              <PostsFeed handleTabChange={handleTabChange} />
            )}

            {activeTab === "nearbyProducts" && <NearbyProducts />}

            {activeTab === "my-posts" && <PostsFeed userOnly={true} />}

            {activeTab === "requestProduct" && <ProductRequestForm />}

            {/* Requests Tab */}
            {activeTab === "requests" && (
              <>
                {requests.filter((request) =>
                  request?.product?.name
                    .toLowerCase()
                    .includes(
                      searchQuery === ""
                        ? request?.product?.name?.toLowerCase()
                        : searchQuery?.toLowerCase()
                    )
                ).length === 0 ? (
                  <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-50 flex items-center justify-center">
                      <Gift className="w-8 h-8 text-purple-300" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No Requests Yet
                    </h3>
                    <p className="text-sm text-gray-500 max-w-md mx-auto">
                      Get more requests on your products and find from local
                      retailers!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {requests
                      .filter((request) =>
                        request?.product?.name
                          .toLowerCase()
                          .includes(
                            searchQuery === ""
                              ? request?.product?.name?.toLowerCase()
                              : searchQuery?.toLowerCase()
                          )
                      )
                      .map((request) => (
                        <div
                          key={request.id}
                          className="bg-white rounded-xl border border-gray-100 overflow-hidden"
                        >
                          <div className="flex flex-col lg:flex-row">
                            {/* Product Image */}
                            <div className="w-full lg:w-80 h-48 lg:h-[400px] relative">
                              <img
                                src={`http://localhost:3000${request?.product?.image}`}
                                alt={request?.product?.name}
                                className="w-full h-full object-contain p-3"
                              />
                            </div>

                            {/* Product Details */}
                            <div className="flex-1 p-5 lg:p-6">
                              {/* Header Section with Product Info and Actions */}
                              <div className="flex flex-col gap-4 mb-6">
                                {/* Product Info */}
                                <div className="flex items-start justify-between">
                                  <div className="space-y-2">
                                    <h2 className="text-xl font-semibold text-gray-900">
                                      {request?.product?.name}
                                    </h2>
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm text-gray-500">
                                        Expected Price:
                                      </span>
                                      <span className="text-sm font-medium text-gray-900">
                                        ₹{request?.expectedPrice}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Status and Actions */}
                                  <div className="flex items-center gap-3">
                                    <span
                                      className={`
                          px-3 py-1.5 rounded-full text-xs font-medium
                          ${
                            request.status === "pending"
                              ? "bg-yellow-50 text-yellow-700"
                              : request.status === "accepted"
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-700"
                          }
                        `}
                                    >
                                      {request.status}
                                    </span>
                                    <button
                                      onClick={() => setEditingRequest(request)}
                                      className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-50"
                                    >
                                      <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                      onClick={() =>
                                        handleDeleteRequest(request.id)
                                      }
                                      className="px-3 py-1.5 bg-red-50 text-red-600 rounded-full hover:bg-red-100 transition-colors text-xs font-medium"
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </div>

                                {/* Divider */}
                                <div className="border-t border-gray-100"></div>
                              </div>

                              {/* Retailer Requests Section */}
                              {request.retailerRequests.filter(
                                (request) => request.status === "accepted"
                              ).length > 0 ? (
                                <div className="space-y-4 max-h-[440px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-gray-50">
                                  {request.retailerRequests
                                    .filter(
                                      (retailerRequest) =>
                                        retailerRequest.status === "accepted"
                                    )
                                    .map((retailerRequest) => (
                                      <div
                                        key={retailerRequest.id}
                                        className="bg-gray-50 rounded-lg hover:bg-gray-100/50 transition-colors"
                                      >
                                        <div
                                          className="p-4 cursor-pointer"
                                          onClick={() =>
                                            toggleRetailerDropdown(
                                              retailerRequest.id
                                            )
                                          }
                                        >
                                          <div className="flex items-start justify-between">
                                            <div className="flex gap-3">
                                              <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center flex-shrink-0">
                                                <Store className="w-5 h-5 text-purple-600" />
                                              </div>
                                              <div>
                                                <p className="font-medium text-gray-900 text-sm">
                                                  {
                                                    retailerRequest?.retailer
                                                      ?.email
                                                  }
                                                </p>
                                                <p className="text-xs text-gray-500 mt-1">
                                                  {
                                                    retailerRequest.retailer
                                                      .address
                                                  }
                                                </p>
                                                <button
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    const url = `https://www.google.com/maps/dir/?api=1&destination=${request.lat},${request.lng}`;
                                                    window.open(url, "_blank");
                                                  }}
                                                  className="mt-3 inline-flex items-center px-3 py-1.5 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors gap-1.5 text-xs font-medium"
                                                >
                                                  <MapPin className="w-3.5 h-3.5" />
                                                  Get Directions
                                                </button>
                                              </div>
                                            </div>

                                            <div
                                              className={`
                                  transform transition-transform duration-200
                                  ${
                                    expandedRetailerId === retailerRequest.id
                                      ? "rotate-180"
                                      : ""
                                  }
                                `}
                                            >
                                              <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center">
                                                <ChevronDown className="w-5 h-5 text-purple-600" />
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                </div>
                              ) : (
                                <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
                                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-50 flex items-center justify-center">
                                    <Gift className="w-8 h-8 text-purple-300" />
                                  </div>
                                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                                    No Requests Yet
                                  </h3>
                                  <p className="text-sm text-gray-500 max-w-md mx-auto">
                                    Get more requests on your products and find
                                    from local retailers!
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Expanded Chat Section */}
                          {request.retailerRequests
                            .filter(
                              (retailerRequest) =>
                                retailerRequest.status === "accepted"
                            )
                            .map(
                              (retailerRequest) =>
                                expandedRetailerId === retailerRequest.id && (
                                  <div
                                    key={`expanded-${retailerRequest.id}`}
                                    className="border-t border-gray-100"
                                  >
                                    <div className="p-3 bg-gray-50">
                                      {request.status === "accepted" && (
                                        <div>
                                          <ChatComponentCustomer
                                            requestId={request.id}
                                            retailerRequestId={
                                              retailerRequest.id
                                            }
                                          />
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )
                            )}
                        </div>
                      ))}
                  </div>
                )}
              </>
            )}
            {activeTab === "createPost" && <CreatePost />}

            {activeTab === "ads" && <AdDisplay />}

            {activeTab === "coupons" && <div>{renderCoupons()}</div>}

            {activeTab === "nearbyRetailers" && <RetailerMap />}
          </div>
        </div>

        {/* Modal */}
        {editingRequest && (
          <RequestUpdateModal
            request={editingRequest}
            onUpdate={handleUpdateRequest}
            onClose={() => setEditingRequest(null)}
          />
        )}
      </div>
    </div>
  );
}

export default CustomerDashboard;
