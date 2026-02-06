// import { useEffect, useState } from "react";
// import {
//   Bell,
//   Search,
//   Menu,
//   X,
//   Heart,
//   Gift,
//   Calendar,
//   Tag,
//   Edit,
//   Trash2,
//   Plus,
//   Mail,
// } from "lucide-react";
// import axios from "axios";
// import { io } from "socket.io-client";
// import ChatComponent from "../Chat/ChatComponent";
// import { AdForm, AdRetailerDisplay } from "../Admin/AdForm";
// import Analytics from "./Analytics";
// import { useNavigate,useSearchParams } from "react-router-dom";
// import CouponForm from "../posts/CouponForm";
// import ProductUploadForm from "../Retailer/ProductUploadForm";
// import EditProductModal from "../Retailer/EditProductModal";

// const RetailerDashboard = () => {
//   const [requests, setRequests] = useState([]);
//   const [posts, setPosts] = useState([]);
//   const [stats, setStats] = useState(null);
//   const [error, setError] = useState(null);
//   // const [activeTab, setActiveTab] = useState("requests");
//   const [isMenuOpen, setIsMenuOpen] = useState(false);
//   const [selectedPost, setSelectedPost] = useState(null);
//   const [showCouponForm, setShowCouponForm] = useState(false);
//   const [myProducts, setMyProducts] = useState([]);
//   const [coupons, setCoupons] = useState([]);
//   const [couponStats, setCouponStats] = useState(null);
//   const [couponFilter, setCouponFilter] = useState("all");
//   const [success, setSuccess] = useState("");
//   const [showEditModal, setShowEditModal] = useState(false);
//   const [editingProduct, setEditingProduct] = useState(null);
//   const [inquiries, setInquiries] = useState([]);
//   const [loadingInquiries, setLoadingInquiries] = useState(false);
//   const [searchParams, setSearchParams] = useSearchParams();
//   const activeTab = searchParams.get("tab") || "requests";

//   const navigate = useNavigate();
//   const handleEditProduct = (product) => {
//     setEditingProduct(product);
//     setShowEditModal(true);
//   };
//   const handleTabChange = (tab) => {
//     setSearchParams({ tab });

//   };

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const token = localStorage.getItem("token");
//         const retailerId = localStorage.getItem("retailerId");

//         if (activeTab === "coupons") {
//           // Fetch coupons and stats when coupons tab is active
//           const [couponsRes, statsRes] = await Promise.all([
//             axios.get(
//               "http://localhost:3000/api/posts/retailerupdate/coupons",
//               {
//                 headers: { Authorization: `Bearer ${token}` },
//               }
//             ),
//             axios.get(
//               "http://localhost:3000/api/posts/retailerupdate/coupon-stats",
//               {
//                 headers: { Authorization: `Bearer ${token}` },
//               }
//             ),
//           ]);
//           setCoupons(couponsRes.data);
//           setCouponStats(statsRes.data);
//         } else if (activeTab === "requests") {
//           // Fetch other data for other tabs
//           const [requestsRes] = await Promise.all([
//             axios.get("http://localhost:3000/api/requests/retailer", {
//               headers: { Authorization: `Bearer ${token}` },
//             }),
//           ]);
//           setRequests(requestsRes.data);
//         } else if (activeTab === "posts") {
//           const [requestsRes, postsRes, statsRes] = await Promise.all([
//             axios.get("http://localhost:3000/api/requests/retailer", {
//               headers: { Authorization: `Bearer ${token}` },
//             }),
//             axios.get(
//               `http://localhost:3000/api/posts/retailer/${retailerId}`,
//               {
//                 headers: { Authorization: `Bearer ${token}` },
//               }
//             ),
//             axios.get(
//               `http://localhost:3000/api/posts/retailer/${retailerId}/stats`,
//               {
//                 headers: { Authorization: `Bearer ${token}` },
//               }
//             ),
//           ]);
//           setRequests(requestsRes.data);
//           setPosts(postsRes.data);
//           setStats(statsRes.data);
//         }
//       } catch (err) {
//         setError("No Posts Found");
//       }
//     };

//     fetchData();
//   }, [activeTab]);

//   const handleRedeemCoupon = async (couponId) => {
//     try {
//       const token = localStorage.getItem("token");
//       await axios.post(
//         `http://localhost:3000/api/posts/coupons/${couponId}/redeem`,
//         {},
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       setCoupons(
//         coupons.map((coupon) =>
//           coupon.id === couponId
//             ? { ...coupon, isUsed: true, redeemedAt: new Date() }
//             : coupon
//         )
//       );
//     } catch (err) {
//       setError("Failed to redeem coupon");
//     }
//   };

//   const renderCouponStats = () => (
//     <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
//       {[
//         {
//           label: "Total Coupons",
//           value: couponStats?.total || 0,
//           color: "blue",
//         },
//         { label: "Active", value: couponStats?.active || 0, color: "green" },
//         {
//           label: "Redeemed",
//           value: couponStats?.redeemed || 0,
//           color: "purple",
//         },
//         { label: "Expired", value: couponStats?.expired || 0, color: "red" },
//       ].map((stat, index) => (
//         <div
//           key={index}
//           className="bg-white rounded-xl shadow-lg p-6 transition-transform hover:scale-105"
//         >
//           <h3 className={`text-sm font-medium text-${stat.color}-500 mb-2`}>
//             {stat.label}
//           </h3>
//           <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
//         </div>
//       ))}
//     </div>
//   );

//   const renderCoupons = () => {
//     const isExpired = (date) => new Date(date) < new Date();

//     const filteredCoupons = coupons.filter((coupon) => {
//       switch (couponFilter) {
//         case "active":
//           return !coupon.isUsed && !isExpired(coupon.expiresAt);
//         case "redeemed":
//           return coupon.isUsed;
//         case "expired":
//           return !coupon.isUsed && isExpired(coupon.expiresAt);
//         default:
//           return true;
//       }
//     });

//     return (
//       <div className="space-y-6">
//         <div className="flex space-x-2 mb-6">
//           {["all", "active", "redeemed", "expired"].map((filter) => (
//             <button
//               key={filter}
//               onClick={() => setCouponFilter(filter)}
//               className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
//                 couponFilter === filter
//                   ? "bg-blue-100 text-blue-700"
//                   : "text-gray-500 hover:bg-gray-100"
//               }`}
//             >
//               {filter.charAt(0).toUpperCase() + filter.slice(1)}
//             </button>
//           ))}
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//           {filteredCoupons.map((coupon) => {
//             const expired = isExpired(coupon.expiresAt);
//             return (
//               <div
//                 key={coupon.id}
//                 className="bg-white rounded-xl shadow-lg overflow-hidden"
//               >
//                 <div className="p-6 border-b border-gray-100">
//                   <div className="flex justify-between items-start mb-4">
//                     <div>
//                       <div className="flex items-center space-x-2">
//                         <Tag className="w-5 h-5 text-blue-500" />
//                         <h3 className="text-lg font-semibold text-gray-800">
//                           {coupon.code}
//                         </h3>
//                       </div>
//                       <p className="text-sm text-gray-500 mt-1">
//                         For post by: {coupon.post.customer.email}
//                       </p>
//                     </div>
//                     <span
//                       className={`px-3 py-1 rounded-full text-sm font-medium ${
//                         coupon.isUsed
//                           ? "bg-purple-100 text-purple-700"
//                           : expired
//                           ? "bg-red-100 text-red-700"
//                           : "bg-green-100 text-green-700"
//                       }`}
//                     >
//                       {coupon.isUsed
//                         ? "Redeemed"
//                         : expired
//                         ? "Expired"
//                         : "Active"}
//                     </span>
//                   </div>

//                   <div className="space-y-2 text-sm">
//                     <div className="flex items-center text-gray-600">
//                       <Gift className="w-4 h-4 mr-2" />
//                       <span>{coupon.discount}% OFF</span>
//                     </div>
//                     <div className="flex items-center text-gray-600">
//                       <Calendar className="w-4 h-4 mr-2" />
//                       <span>
//                         Expires:{" "}
//                         {new Date(coupon.expiresAt).toLocaleDateString()}
//                       </span>
//                     </div>
//                   </div>

//                   {!coupon.isUsed && !expired && (
//                     <button
//                       onClick={() => handleRedeemCoupon(coupon.id)}
//                       className="mt-4 w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
//                     >
//                       Mark as Redeemed
//                     </button>
//                   )}
//                 </div>

//                 <div className="p-4 bg-gray-50">
//                   <p className="text-sm text-gray-600 line-clamp-2">
//                     Post: {coupon.post.description}
//                   </p>
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     );
//   };

//   useEffect(() => {
//     const socket = io("http://localhost:3000", {
//       auth: {
//         token: localStorage.getItem("token"),
//       },
//     });

//     const retailerId = localStorage.getItem("retailerId");
//     socket.emit("joinRetailer", retailerId);

//     socket.on("requestCreated", (newRequest) => {
//       setRequests((prevRequests) => [...prevRequests, newRequest]);
//     });

//     socket.on("requestUpdated", (updatedRequest) => {
//       setRequests((prevRequests) =>
//         prevRequests.map((req) =>
//           req.id === updatedRequest.id ? updatedRequest : req
//         )
//       );
//     });

//     socket.on("postCreated", (newPost) => {
//       if (newPost.retailerId === parseInt(retailerId)) {
//         setPosts((prevPosts) => [newPost, ...prevPosts]);
//         updateStats();
//       }
//     });

//     return () => {
//       socket.disconnect();
//     };
//   }, []);

//   const updateStats = async () => {
//     try {
//       const token = localStorage.getItem("token");
//       const retailerId = localStorage.getItem("retailerId");
//       const response = await axios.get(
//         `http://localhost:3000/api/posts/retailer/${retailerId}/stats`,
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );
//       setStats(response.data);
//     } catch (err) {
//       console.error("Failed to update stats:", err);
//     }
//   };

//   const handleRequest = async (requestId, action) => {
//     try {
//       const token = localStorage.getItem("token");
//       await axios.post(
//         `http://localhost:3000/api/requests/${requestId}/${action}`,
//         {},
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );
//       window.location.reload(false);
//     } catch (err) {
//       if (err.response?.status === 409) {
//         setError("This request has already been processed");
//       } else if (err.response?.status === 404) {
//         setError("No pending request found for you");
//       } else {
//         setError("Failed to process request");
//       }
//     }
//   };

//   const navTabs = [
//     { id: "requests", label: "Requests" },
//     { id: "posts", label: "Posts" },
//     { id: "ads", label: "Ads" },
//     { id: "analytics", label: "Analytics" },
//     { id: "ownAds", label: "Own Ads" },
//     { id: "coupons", label: "Coupons" },
//     { id: "upload", label: "Upload Product" },
//     { id: "myProducts", label: "My Products" },
//     { id: "inquiries", label: "Inquiries" },
//   ];

//   const handleCreateCoupon = (post) => {
//     setSelectedPost(post);
//     setShowCouponForm(true);
//   };

//   const handleDeleteRequest = async (requestId) => {
//     try {
//       const token = localStorage.getItem("token");
//       await axios.delete(
//         `http://localhost:3000/api/requests/${requestId}/retailer`,
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       setRequests((prevRequests) =>
//         prevRequests.filter((request) => request.requestId !== requestId)
//       );
//     } catch (error) {
//       setError("Failed to delete request");
//     }
//   };

//   const handleCouponCreated = async () => {
//     const token = localStorage.getItem("token");
//     const retailerId = localStorage.getItem("retailerId");
//     const response = await axios.get(
//       `http://localhost:3000/api/posts/retailer/${retailerId}`,
//       {
//         headers: { Authorization: `Bearer ${token}` },
//       }
//     );
//     setPosts(response.data);
//     setShowCouponForm(false);
//     setSelectedPost(null);
//   };

//   useEffect(() => {
//     if (activeTab === "inquiries") {
//       fetchInquiries();
//     }
//   }, [activeTab]);

//   const fetchInquiries = async () => {
//     try {
//       setLoadingInquiries(true);
//       const token = localStorage.getItem("token");
//       const response = await axios.get(
//         "http://localhost:3000/api/inquiries/retailer",
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );
//       setInquiries(response.data);
//     } catch (err) {
//       setError("Failed to fetch inquiries");
//       console.error("Error fetching inquiries:", err);
//     } finally {
//       setLoadingInquiries(false);
//     }
//   };

//   const handleDeleteInquiry = async (inquiryId) => {
//     try {
//       const token = localStorage.getItem("token");
//       await axios.delete(`http://localhost:3000/api/inquiries/${inquiryId}`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });

//       // Remove the deleted inquiry from the state
//       setInquiries((prevInquiries) =>
//         prevInquiries.filter((inquiry) => inquiry.id !== inquiryId)
//       );

//       // Show success message
//       setSuccess("Inquiry deleted successfully");

//       // Clear success message after 3 seconds
//       setTimeout(() => {
//         setSuccess("");
//       }, 3000);
//     } catch (error) {
//       console.error("Error deleting inquiry:", error);
//       setError("Failed to delete inquiry");
//     }
//   };

//   const renderPostCard = (post) => (
//     <>
//       {!post.isDeleted && (
//         <div
//           key={post.id}
//           className="bg-white rounded-xl shadow-lg overflow-hidden transition-transform hover:scale-105"
//         >
//           <img
//             src={`http://localhost:3000${post.image}`}
//             alt="Post"
//             className="w-full h-48 object-cover"
//           />
//           <div className="p-6">
//             <div className="flex items-center justify-between mb-4">
//               <span className="text-sm text-gray-500">
//                 {new Date(post.createdAt).toLocaleDateString()}
//               </span>
//               <div className="flex items-center space-x-4">
//                 <div className="flex items-center">
//                   <Heart className="w-5 h-5 text-red-500 mr-1" />
//                   <span className="font-medium">
//                     {post.likes ? post.likes.length : 0}
//                   </span>
//                 </div>
//                 <div className="flex items-center">
//                   <span className="text-yellow-400 mr-1">★</span>
//                   <span className="font-medium">{post.rating}</span>
//                 </div>
//               </div>
//             </div>
//             <p className="text-gray-700 mb-4">{post.description}</p>
//             <div className="flex items-center justify-between">
//               <p className="text-sm text-gray-500">
//                 Posted by: {post.customer.email}
//               </p>
//               {post.likes?.length > 0 && (
//                 <button
//                   onClick={() => handleCreateCoupon(post)}
//                   className="flex items-center space-x-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
//                 >
//                   <Gift className="w-4 h-4" />
//                   <span>Create Coupon</span>
//                 </button>
//               )}
//               {post.coupons?.length > 0 && (
//                 <div className="flex items-center space-x-2 text-green-600">
//                   <Gift className="w-4 h-4" />
//                   <span className="text-sm">
//                     {post.coupons.length} Coupon(s) Created
//                   </span>
//                 </div>
//               )}
//             </div>
//             {post.likes && post.likes.length > 0 && (
//               <div className="mt-4">
//                 <div className="bg-gray-200 rounded-full h-2">
//                   <div
//                     className="bg-purple-500 rounded-full h-2 transition-all duration-500"
//                     style={{ width: `${(post.likes.length / 15) * 100}%` }}
//                   />
//                 </div>
//                 <p className="text-sm text-gray-500 mt-1">
//                   {15 - post.likes.length} more likes needed for coupon
//                   eligibility
//                 </p>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </>
//   );

//   const renderInquiries = () => {
//     if (loadingInquiries) {
//       return (
//         <div className="flex justify-center items-center h-64">
//           <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
//         </div>
//       );
//     }

//     return (
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {inquiries.map((inquiry) => (
//           <div
//             key={inquiry.id}
//             className="bg-white rounded-xl shadow-lg overflow-hidden transition-transform hover:scale-105"
//           >
//             <div className="p-6">
//               <div className="flex items-center justify-between mb-4">
//                 <span className="text-sm text-gray-500">
//                   {new Date(inquiry.createdAt).toLocaleDateString()}
//                 </span>
//                 <div className="flex items-center space-x-2">
//                   {inquiry.product && (
//                     <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
//                       Product Inquiry
//                     </span>
//                   )}
//                   <button
//                     onClick={() => {
//                       if (
//                         window.confirm(
//                           "Are you sure you want to delete this inquiry?"
//                         )
//                       ) {
//                         handleDeleteInquiry(inquiry.id);
//                       }
//                     }}
//                     className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
//                   >
//                     <Trash2 className="w-4 h-4" />
//                   </button>
//                 </div>
//               </div>

//               <div className="mb-4">
//                 <h3 className="font-semibold text-gray-800 mb-2">
//                   From: {inquiry.sender.email}
//                 </h3>
//                 <p className="text-gray-600">{inquiry.message}</p>
//               </div>

//               {inquiry.product && (
//                 <div className="border-t border-gray-100 pt-4">
//                   <div className="flex items-center space-x-4">
//                     <img
//                       src={`http://localhost:3000${inquiry.product.image}`}
//                       alt={inquiry.product.name}
//                       className="w-16 h-16 object-cover rounded-lg"
//                     />
//                     <div>
//                       <h4 className="font-medium text-gray-800">
//                         {inquiry.product.name}
//                       </h4>
//                       <p className="text-sm text-gray-500">
//                         {inquiry.product.category}
//                       </p>
//                     </div>
//                   </div>
//                 </div>
//               )}

//               <div className="mt-4">
//                 <button
//                   onClick={() => {
//                     const mailtoLink = `mailto:${
//                       inquiry.sender.email
//                     }?subject=Re: Product Inquiry&body=Hi, thank you for your inquiry about ${
//                       inquiry.product?.name || "our product"
//                     }.`;
//                     window.location.href = mailtoLink;
//                   }}
//                   className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
//                 >
//                   <Mail className="w-4 h-4" />
//                   Respond via Email
//                 </button>
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>
//     );
//   };

//   const renderCouponModal = () =>
//     showCouponForm &&
//     selectedPost && (
//       <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//         <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
//           <div className="flex justify-between items-center mb-4">
//             <h3 className="text-lg font-semibold">Create Coupon</h3>
//             <button
//               onClick={() => {
//                 setShowCouponForm(false);
//                 setSelectedPost(null);
//               }}
//               className="text-gray-500 hover:text-gray-700"
//             >
//               <X className="w-6 h-6" />
//             </button>
//           </div>
//           <CouponForm
//             post={selectedPost}
//             onCouponCreated={handleCouponCreated}
//           />
//         </div>
//       </div>
//     );

//   const renderStats = () => (
//     <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
//       {[
//         { label: "Total Posts", value: stats?.totalPosts || 0 },
//         {
//           label: "Average Rating",
//           value: (
//             <div className="flex items-center">
//               <span>{(stats?.averageRating || 0).toFixed(1)}</span>
//               <span className="text-yellow-400 ml-1">★</span>
//             </div>
//           ),
//         },
//         { label: "Recent Posts", value: stats?.recentPosts || 0 },
//       ].map((stat, index) => (
//         <div
//           key={index}
//           className="bg-white rounded-xl shadow-lg p-6 transition-transform hover:scale-105"
//         >
//           <h3 className="text-sm font-medium text-gray-500 mb-2">
//             {stat.label}
//           </h3>
//           <div className="text-3xl font-bold text-gray-900">
//             {typeof stat.value === "object" ? stat.value : stat.value}
//           </div>
//         </div>
//       ))}
//     </div>
//   );

//   const handleDeleteProduct = async (productId) => {
//     if (window.confirm("Are you sure you want to delete this product?")) {
//       try {
//         const token = localStorage.getItem("token");
//         await axios.delete(`http://localhost:3000/api/products/${productId}`, {
//           headers: { Authorization: `Bearer ${token}` },
//         });
//         fetchProducts(); // Refresh the products list
//         setSuccess("Product deleted successfully");
//       } catch (err) {
//         console.error("Failed to delete product:", err);
//         setError("Failed to delete product");
//       }
//     }
//   };

//   const renderProductCards = () => (
//     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//       {myProducts.map((product) => (
//         <div
//           key={product.id}
//           className="bg-white rounded-xl shadow-lg overflow-hidden transition-transform hover:scale-105"
//         >
//           <div className="relative h-48">
//             <img
//               src={`http://localhost:3000${product.image}`}
//               alt={product.name}
//               className="w-full h-full object-cover"
//             />
//             <div className="absolute top-2 right-2 flex gap-2">
//               <button
//                 onClick={() => handleEditProduct(product)}
//                 className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
//               >
//                 <Edit className="w-4 h-4" />
//               </button>
//               <button
//                 onClick={() => handleDeleteProduct(product.id)}
//                 className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
//               >
//                 <Trash2 className="w-4 h-4" />
//               </button>
//             </div>
//           </div>
//           <div className="p-6">
//             <h3 className="text-lg font-semibold text-gray-900 mb-2">
//               {product.name}
//             </h3>
//             <div className="flex items-center text-sm text-gray-500 mb-4">
//               <Tag className="w-4 h-4 mr-2" />
//               <span>{product.category}</span>
//             </div>
//             <p className="text-gray-600 text-sm mb-4">{product.description}</p>
//             <div className="text-sm text-gray-500">
//               Added on: {new Date(product.createdAt).toLocaleDateString()}
//             </div>
//           </div>
//         </div>
//       ))}
//     </div>
//   );

//   const fetchProducts = async () => {
//     try {
//       const token = localStorage.getItem("token");
//       const response = await axios.get(
//         "http://localhost:3000/api/products/retailer",
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );
//       setMyProducts(response.data);
//     } catch (err) {
//       console.error("Failed to fetch products:", err);
//       setError("Failed to fetch products");
//     }
//   };

//   // Add this useEffect
//   useEffect(() => {
//     if (activeTab === "myProducts") {
//       fetchProducts();
//     }
//   }, [activeTab]);

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Modern Elevated Navbar */}
//       <nav className="bg-white shadow-lg fixed w-full top-0 z-50">
//         <div className="max-w-7xl mx-auto px-4">
//           <div className="flex justify-between h-16">
//             <div className="flex items-center">
//               <button
//                 onClick={() => setIsMenuOpen(!isMenuOpen)}
//                 className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 md:hidden"
//               >
//                 {isMenuOpen ? (
//                   <X className="h-6 w-6" />
//                 ) : (
//                   <Menu className="h-6 w-6" />
//                 )}
//               </button>
//               <div className="flex-shrink-0 flex items-center">
//                 <span className="text-2xl font-bold text-blue-600">
//                   Retailer Dashboard
//                 </span>
//               </div>
//             </div>

//             {/* Desktop Navigation */}
//             <div className="hidden md:flex md:items-center md:space-x-4">
//               {navTabs.map((tab) => (
//                 <button
//                   key={tab.id}
//                   onClick={() => handleTabChange(tab.id)}
//                   className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
//                     activeTab === tab.id
//                       ? "bg-black-100 text-blue-700"
//                       : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
//                   }`}
//                 >
//                   {tab.label}
//                 </button>
//               ))}
//             </div>

//             <div className="flex items-center space-x-4">
//               <button
//                 onClick={() => {
//                   navigate("/logout");
//                 }}
//                 className="p-2 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
//               >
//                 Logout
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* Mobile Navigation */}
//         <div
//           className={`${
//             isMenuOpen ? "block" : "hidden"
//           } md:hidden bg-white border-t border-gray-200`}
//         >
//           <div className="px-2 pt-2 pb-3 space-y-1">
//             {navTabs.map((tab) => (
//               <button
//                 key={tab.id}
//                 onClick={() => {
//                   handleTabChange(tab.id);
//                   setIsMenuOpen(false);
//                 }}
//                 className={`block px-3 py-2 rounded-md text-base font-medium w-full text-left ${
//                   activeTab === tab.id
//                     ? "bg-black-100 text-blue-700"
//                     : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
//                 }`}
//               >
//                 {tab.label}
//               </button>
//             ))}
//           </div>
//         </div>
//       </nav>

//       {/* Main Content */}
//       <main className="max-w-[1380px] mx-auto pt-20 pb-6 px-4">
//         {error && (
//           <div className="mb-4 p-4 bg-red-50 rounded-lg border border-red-200">
//             <p className="text-red-700">{error}</p>
//           </div>
//         )}

//         <div className="mt-6">
//           {activeTab === "requests" && (
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               {requests.map((request) => (
//                 <div
//                   key={request.id}
//                   className="bg-white rounded-lg shadow-md overflow-hidden"
//                 >
//                   <div className="flex flex-col md:flex-row">
//                     {/* Left side for the image */}
//                     <div className="w-full md:w-2/5 h-48 md:h-auto">
//                       <img
//                         src={`http://localhost:3000${request?.request?.product?.image}`}
//                         alt={request?.product?.name}
//                         className="w-full h-full object-contain"
//                       />
//                     </div>

//                     {/* Right side for details */}
//                     <div className="w-full md:w-3/5 p-2">
//                       <h2 className="text-xl font-semibold mb-2 flex flex-col md:flex-row items-start md:items-center gap-2">
//                         {request?.request?.product?.name}
//                         <div className="flex gap-4">
//                           <span
//                             className={`mt-2 md:ml-2 text-sm px-2 py-1 rounded ${
//                               request.status === "pending"
//                                 ? "bg-yellow-100 text-yellow-800"
//                                 : request.status === "accepted"
//                                 ? "bg-green-100 text-green-800"
//                                 : "bg-red-100 text-red-800"
//                             }`}
//                           >
//                             {request.status}
//                           </span>
//                           <button
//                             onClick={() =>
//                               handleDeleteRequest(request.requestId)
//                             }
//                             className="mt-2 md:ml-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
//                           >
//                             <Trash2 size={20} />
//                           </button>
//                         </div>
//                       </h2>

//                       {request.status === "accepted" && (
//                         <ChatComponent
//                           requestId={request.requestId}
//                           retailerRequestId={request.id}
//                         />
//                       )}

//                       {request.status === "pending" && (
//                         <div className="mt-4 flex flex-col sm:flex-row gap-2">
//                           <button
//                             className="flex-1 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors"
//                             onClick={() =>
//                               handleRequest(request.requestId, "accept")
//                             }
//                           >
//                             Accept
//                           </button>
//                           <button
//                             className="flex-1 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
//                             onClick={() =>
//                               handleRequest(request.requestId, "reject")
//                             }
//                           >
//                             Reject
//                           </button>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}

//           {activeTab === "posts" && (
//             <>
//               {renderStats()}
//               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//                 {posts.map((post) => renderPostCard(post))}
//               </div>
//             </>
//           )}

//           {/* Inside your main content div */}
//           {activeTab === "myProducts" && (
//             <div className="space-y-6">
//               <div className="flex justify-between items-center mb-6">
//                 <h2 className="text-2xl font-bold text-gray-900">
//                   My Products
//                 </h2>
//                 <button
//                   onClick={() => handleTabChange("upload")}
//                   className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
//                 >
//                   <Plus className="w-4 h-4" />
//                   <span>Add New Product</span>
//                 </button>
//               </div>
//               {renderProductCards()}
//             </div>
//           )}

//           {activeTab === "inquiries" && renderInquiries()}

//           {activeTab === "analytics" && (
//             <Analytics posts={posts} requests={requests} />
//           )}
//           {activeTab === "ownAds" && <AdRetailerDisplay />}
//           {activeTab === "ads" && <AdForm />}
//           {activeTab === "coupons" && (
//             <>
//               {renderCouponStats()}
//               {renderCoupons()}
//             </>
//           )}
//           {activeTab === "upload" && <ProductUploadForm />}
//         </div>
//       </main>
//       {renderCouponModal()}
//       {showEditModal && editingProduct && (
//         <EditProductModal
//           product={editingProduct}
//           onClose={() => {
//             setShowEditModal(false);
//             setEditingProduct(null);
//           }}
//           onUpdate={() => {
//             // Refresh the products list
//             const token = localStorage.getItem("token");
//             axios
//               .get("http://localhost:3000/api/products/retailer", {
//                 headers: { Authorization: `Bearer ${token}` },
//               })
//               .then((response) => {
//                 setMyProducts(response.data);
//                 setSuccess("Product updated successfully");

//                 // Clear success message after 3 seconds
//                 setTimeout(() => {
//                   setSuccess("");
//                 }, 3000);
//               })
//               .catch((err) => {
//                 console.error("Failed to refresh products:", err);
//                 setError("Failed to refresh products");
//               });
//           }}
//         />
//       )}
//     </div>
//   );
// };

// export default RetailerDashboard;

import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Search,
  Menu,
  X,
  Heart,
  Gift,
  Calendar,
  Tag,
  Edit,
  Trash2,
  Plus,
  Mail,
  CheckCircle,
  Clock,
  Ticket,
  Package,
  MessageSquare,
  LogOut,
  User,
  FileText,
  Target,
  BarChart2,
  Upload,
  Star,
  ChevronDown,
} from "lucide-react";
import axios from "axios";
import { io } from "socket.io-client";
import ChatComponent from "../Chat/ChatComponent";
import { AdForm, AdRetailerDisplay } from "../Admin/AdForm";
import Analytics from "./Analytics";
import { useNavigate, useSearchParams } from "react-router-dom";
import CouponForm from "../posts/CouponForm";
import ProductUploadForm from "../Retailer/ProductUploadForm";
import EditProductModal from "../Retailer/EditProductModal";

const RetailerDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  // const [activeTab, setActiveTab] = useState("requests");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [myProducts, setMyProducts] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [couponStats, setCouponStats] = useState(null);
  const [couponFilter, setCouponFilter] = useState("all");
  const [success, setSuccess] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [inquiries, setInquiries] = useState([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "requests";
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState('All Time');
  const [filteredRequests , setFilteredRequests] = useState()
  const dropdownRef = useRef(null);
  
  const options = [
    'All Time',
    'Today',
    'This Week',
    'This Month',
    'This Quarter',
    'This Year'
  ];
  // Filter requests based on search query
  const filteredRequestss = requests.filter(request => {
    if (!searchQuery.trim()) return true;

    const searchTerm = searchQuery.toLowerCase();
    return (
      request?.request?.product?.name?.toLowerCase().includes(searchTerm) ||
      request?.request?.customer?.email?.toLowerCase().includes(searchTerm)
    );
  });
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getLocalDate = (dateString) => {
    const date = new Date(dateString);
    return new Date(date.getTime() - (date.getTimezoneOffset() * 60000));
  };

  const handleSelect = (option) => {
    setSelectedOption(option);
    setIsOpen(false);

    const now = new Date();
    let startDate = new Date();
    let dayOfWeek, quarter;
    
    // Convert to local timezone
    now.setHours(23, 59, 59, 999);
    
    switch (option) {
      case 'Today':
        startDate.setHours(0, 0, 0, 0);
        break;
        
      case 'This Week':
        // Get the first day of current week (Sunday)
        dayOfWeek = now.getDay();
        startDate = new Date(now);
        startDate.setDate(now.getDate() - dayOfWeek);
        startDate.setHours(0, 0, 0, 0);
        break;
        
      case 'This Month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        break;
        
      case 'This Quarter':
        quarter = Math.floor(now.getMonth() / 3);
        startDate = new Date(now.getFullYear(), quarter * 3, 1, 0, 0, 0, 0);
        break;
        
      case 'This Year':
        startDate = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
        break;
        
      default: // All Time
        setFilteredRequests(requests);
        return;
    }

    const filtered = requests.filter(request => {
      // Convert createdAt to local timezone for comparison
      const createdAt = getLocalDate(request.request.createdAt);
      return createdAt >= startDate && createdAt <= now;
    });

    setFilteredRequests(filtered);
    
    // Optional: Log the date ranges for debugging
    console.log('Date Range:', {
      option,
      startDate: startDate.toISOString(),
      endDate: now.toISOString(),
      filteredCount: filtered.length,
      totalCount: requests.length
    });
  };

  const navigate = useNavigate();
  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setShowEditModal(true);
  };
  const handleTabChange = (tab) => {
    setSearchParams({ tab });
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        const retailerId = localStorage.getItem("retailerId");

        if (activeTab === "coupons") {
          // Fetch coupons and stats when coupons tab is active
          const [couponsRes, statsRes] = await Promise.all([
            axios.get(
              "http://localhost:3000/api/posts/retailerupdate/coupons",
              {
                headers: { Authorization: `Bearer ${token}` },
              }
            ),
            axios.get(
              "http://localhost:3000/api/posts/retailerupdate/coupon-stats",
              {
                headers: { Authorization: `Bearer ${token}` },
              }
            ),
          ]);
          setCoupons(couponsRes.data);
          setCouponStats(statsRes.data);
        } else if (activeTab === "requests") {
          // Fetch other data for other tabs
          const [requestsRes] = await Promise.all([
            axios.get("http://localhost:3000/api/requests/retailer", {
              headers: { Authorization: `Bearer ${token}` },
            }),
          ]);
          setRequests(requestsRes.data);
          console.log(requestsRes.data);
        } else if (activeTab === "posts") {
          const [requestsRes, postsRes, statsRes] = await Promise.all([
            axios.get("http://localhost:3000/api/requests/retailer", {
              headers: { Authorization: `Bearer ${token}` },
            }),
            axios.get(
              `http://localhost:3000/api/posts/retailer/${retailerId}`,
              {
                headers: { Authorization: `Bearer ${token}` },
              }
            ),
            axios.get(
              `http://localhost:3000/api/posts/retailer/${retailerId}/stats`,
              {
                headers: { Authorization: `Bearer ${token}` },
              }
            ),
          ]);
          setRequests(requestsRes.data);
          setPosts(postsRes.data);
          setStats(statsRes.data);
        }
      } catch (err) {
        setError("No Posts Found");
      }
    };

    fetchData();
  }, [activeTab]);

  const handleRedeemCoupon = async (couponId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:3000/api/posts/coupons/${couponId}/redeem`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setCoupons(
        coupons.map((coupon) =>
          coupon.id === couponId
            ? { ...coupon, isUsed: true, redeemedAt: new Date() }
            : coupon
        )
      );
    } catch (err) {
      setError("Failed to redeem coupon");
    }
  };

  const renderCouponStats = () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      {[
        {
          label: "Total Coupons",
          value: couponStats?.total || 0,
          color: "teal",
          icon: <Tag className="w-6 h-6" />,
        },
        {
          label: "Active",
          value: couponStats?.active || 0,
          color: "emerald",
          icon: <CheckCircle className="w-6 h-6" />,
        },
        {
          label: "Redeemed",
          value: couponStats?.redeemed || 0,
          color: "violet",
          icon: <Gift className="w-6 h-6" />,
        },
        {
          label: "Expired",
          value: couponStats?.expired || 0,
          color: "rose",
          icon: <Clock className="w-6 h-6" />,
        },
      ].map((stat, index) => (
        <div
          key={index}
          className="bg-white rounded-2xl shadow-lg p-6 transition-all hover:shadow-xl"
        >
          <div
            className={`flex items-center gap-3 mb-4 text-${stat.color}-500`}
          >
            {stat.icon}
            <h3 className="text-sm font-medium">{stat.label}</h3>
          </div>
          <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
        </div>
      ))}
    </div>
  );

  const renderCoupons = () => {
    const isExpired = (date) => new Date(date) < new Date();

    const filteredCoupons = coupons.filter((coupon) => {
      switch (couponFilter) {
        case "active":
          return !coupon.isUsed && !isExpired(coupon.expiresAt);
        case "redeemed":
          return coupon.isUsed;
        case "expired":
          return !coupon.isUsed && isExpired(coupon.expiresAt);
        default:
          return true;
      }
    });

    return (
      // <div className="space-y-6">
      //   <div className="flex space-x-2 mb-6">
      //     {["all", "active", "redeemed", "expired"].map((filter) => (
      //       <button
      //         key={filter}
      //         onClick={() => setCouponFilter(filter)}
      //         className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
      //           couponFilter === filter
      //             ? "bg-blue-100 text-blue-700"
      //             : "text-gray-500 hover:bg-gray-100"
      //         }`}
      //       >
      //         {filter.charAt(0).toUpperCase() + filter.slice(1)}
      //       </button>
      //     ))}
      //   </div>

      //   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      //     {filteredCoupons.map((coupon) => {
      //       const expired = isExpired(coupon.expiresAt);
      //       return (
      //         <div
      //           key={coupon.id}
      //           className="bg-white rounded-xl shadow-lg overflow-hidden"
      //         >
      //           <div className="p-6 border-b border-gray-100">
      //             <div className="flex justify-between items-start mb-4">
      //               <div>
      //                 <div className="flex items-center space-x-2">
      //                   <Tag className="w-5 h-5 text-blue-500" />
      //                   <h3 className="text-lg font-semibold text-gray-800">
      //                     {coupon.code}
      //                   </h3>
      //                 </div>
      //                 <p className="text-sm text-gray-500 mt-1">
      //                   For post by: {coupon.post.customer.email}
      //                 </p>
      //               </div>
      //               <span
      //                 className={`px-3 py-1 rounded-full text-sm font-medium ${
      //                   coupon.isUsed
      //                     ? "bg-purple-100 text-purple-700"
      //                     : expired
      //                     ? "bg-red-100 text-red-700"
      //                     : "bg-green-100 text-green-700"
      //                 }`}
      //               >
      //                 {coupon.isUsed
      //                   ? "Redeemed"
      //                   : expired
      //                   ? "Expired"
      //                   : "Active"}
      //               </span>
      //             </div>

      //             <div className="space-y-2 text-sm">
      //               <div className="flex items-center text-gray-600">
      //                 <Gift className="w-4 h-4 mr-2" />
      //                 <span>{coupon.discount}% OFF</span>
      //               </div>
      //               <div className="flex items-center text-gray-600">
      //                 <Calendar className="w-4 h-4 mr-2" />
      //                 <span>
      //                   Expires:{" "}
      //                   {new Date(coupon.expiresAt).toLocaleDateString()}
      //                 </span>
      //               </div>
      //             </div>

      //             {!coupon.isUsed && !expired && (
      //               <button
      //                 onClick={() => handleRedeemCoupon(coupon.id)}
      //                 className="mt-4 w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
      //               >
      //                 Mark as Redeemed
      //               </button>
      //             )}
      //           </div>

      //           <div className="p-4 bg-gray-50">
      //             <p className="text-sm text-gray-600 line-clamp-2">
      //               Post: {coupon.post.description}
      //             </p>
      //           </div>
      //         </div>
      //       );
      //     })}
      //   </div>
      // </div>
      <div className="space-y-6">
        <div className="flex gap-2">
          {["all", "active", "redeemed", "expired"].map((filter) => (
            <button
              key={filter}
              onClick={() => setCouponFilter(filter)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                couponFilter === filter
                  ? "bg-teal-50 text-teal-600"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>

        {filteredCoupons.length === 0 ? (
          <div className="min-h-[400px] flex items-center justify-center">
            <div className="text-center">
              <div className="bg-gray-50 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                <Ticket className="w-12 h-12 text-teal-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                No Coupons Found
              </h3>
              <p className="text-gray-500">
                No coupons available for selected filter
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCoupons.map((coupon) => {
              const expired = isExpired(coupon.expiresAt);
              return (
                <div
                  key={coupon.id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden transition-all hover:shadow-xl"
                >
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Tag className="w-5 h-5 text-teal-500" />
                          <h3 className="text-lg font-semibold text-gray-800">
                            {coupon.code}
                          </h3>
                        </div>
                        <p className="text-sm text-gray-500">
                          For post by: {coupon.post.customer.email}
                        </p>
                      </div>
                      <span
                        className={`px-4 py-1.5 rounded-full text-sm font-medium ${
                          coupon.isUsed
                            ? "bg-violet-50 text-violet-600"
                            : expired
                            ? "bg-rose-50 text-rose-600"
                            : "bg-emerald-50 text-emerald-600"
                        }`}
                      >
                        {coupon.isUsed
                          ? "Redeemed"
                          : expired
                          ? "Expired"
                          : "Active"}
                      </span>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center text-gray-600 bg-gray-50 p-3 rounded-xl">
                        <Gift className="w-5 h-5 mr-3 text-teal-500" />
                        <span className="font-medium">
                          {coupon.discount}% OFF
                        </span>
                      </div>
                      <div className="flex items-center text-gray-600 bg-gray-50 p-3 rounded-xl">
                        <Calendar className="w-5 h-5 mr-3 text-teal-500" />
                        <span>
                          Expires:{" "}
                          {new Date(coupon.expiresAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {!coupon.isUsed && !expired && (
                      <button
                        onClick={() => handleRedeemCoupon(coupon.id)}
                        className="w-full py-3 bg-teal-500 text-white rounded-full hover:bg-teal-600 transition-colors font-medium"
                      >
                        Mark as Redeemed
                      </button>
                    )}
                  </div>

                  <div className="p-4 bg-gray-50 border-t border-gray-100">
                    <p className="text-sm text-gray-600 line-clamp-2">
                      Post: {coupon.post.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  useEffect(() => {
    const socket = io("http://localhost:3000", {
      auth: {
        token: localStorage.getItem("token"),
      },
    });

    const retailerId = localStorage.getItem("retailerId");
    socket.emit("joinRetailer", retailerId);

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

    socket.on("postCreated", (newPost) => {
      if (newPost.retailerId === parseInt(retailerId)) {
        setPosts((prevPosts) => [newPost, ...prevPosts]);
        updateStats();
      }
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const updateStats = async () => {
    try {
      const token = localStorage.getItem("token");
      const retailerId = localStorage.getItem("retailerId");
      const response = await axios.get(
        `http://localhost:3000/api/posts/retailer/${retailerId}/stats`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setStats(response.data);
    } catch (err) {
      console.error("Failed to update stats:", err);
    }
  };

  const handleRequest = async (requestId, action) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:3000/api/requests/${requestId}/${action}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      window.location.reload(false);
    } catch (err) {
      if (err.response?.status === 409) {
        setError("This request has already been processed");
      } else if (err.response?.status === 404) {
        setError("No pending request found for you");
      } else {
        setError("Failed to process request");
      }
    }
  };

  const navTabs = [
    { id: "requests", label: "Requests" },
    { id: "posts", label: "Posts" },
    { id: "ads", label: "Ads" },
    { id: "analytics", label: "Analytics" },
    { id: "ownAds", label: "Own Ads" },
    { id: "coupons", label: "Coupons" },
    { id: "upload", label: "Upload Product" },
    { id: "myProducts", label: "My Products" },
    { id: "inquiries", label: "Inquiries" },
  ];

  const handleCreateCoupon = (post) => {
    setSelectedPost(post);
    setShowCouponForm(true);
  };

  const handleDeleteRequest = async (requestId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `http://localhost:3000/api/requests/${requestId}/retailer`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setRequests((prevRequests) =>
        prevRequests.filter((request) => request.requestId !== requestId)
      );
      window.location.reload(false);
    } catch (error) {
      setError("Failed to delete request");
    }
  };

  const handleCouponCreated = async () => {
    const token = localStorage.getItem("token");
    const retailerId = localStorage.getItem("retailerId");
    const response = await axios.get(
      `http://localhost:3000/api/posts/retailer/${retailerId}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    setPosts(response.data);
    setShowCouponForm(false);
    setSelectedPost(null);
  };

  useEffect(() => {
    if (activeTab === "inquiries") {
      fetchInquiries();
    }
  }, [activeTab]);

  const fetchInquiries = async () => {
    try {
      setLoadingInquiries(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://localhost:3000/api/inquiries/retailer",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setInquiries(response.data);
    } catch (err) {
      setError("Failed to fetch inquiries");
      console.error("Error fetching inquiries:", err);
    } finally {
      setLoadingInquiries(false);
    }
  };

  const handleDeleteInquiry = async (inquiryId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:3000/api/inquiries/${inquiryId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Remove the deleted inquiry from the state
      setInquiries((prevInquiries) =>
        prevInquiries.filter((inquiry) => inquiry.id !== inquiryId)
      );

      // Show success message
      setSuccess("Inquiry deleted successfully");

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess("");
      }, 3000);
    } catch (error) {
      console.error("Error deleting inquiry:", error);
      setError("Failed to delete inquiry");
    }
  };

  const renderPostCard = (post) => (
    <>
      {!post.isDeleted && (
        <div
          key={post.id}
          className="bg-white rounded-2xl shadow-lg overflow-hidden transition-all hover:shadow-xl"
        >
          <div className="relative">
            <img
              src={`http://localhost:3000${post.image}`}
              alt="Post"
              className="w-full h-64 object-contain object-center"
            />
            <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 flex items-center gap-2">
              <Heart className="w-4 h-4 text-red-500" />
              <span className="font-medium text-sm">
                {post.likes?.length || 0}
              </span>
            </div>
          </div>

          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-500">
                {new Date(post.createdAt).toLocaleDateString()}
              </span>
              <div className="flex items-center gap-2 px-3 py-1 bg-yellow-50 rounded-full">
                <span className="text-yellow-400">★</span>
                <span className="font-medium text-sm text-yellow-700">
                  {post.rating}
                </span>
              </div>
            </div>

            <p className="text-gray-700 mb-4">{post.description}</p>

            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Posted by: {post.customer.email}
              </p>
              {post.likes?.length > 0 && !post.coupons?.length && (
                <button
                  onClick={() => handleCreateCoupon(post)}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-50 text-teal-600 rounded-full hover:bg-teal-100 transition-colors"
                >
                  <Gift className="w-4 h-4" />
                  <span>Create Coupon</span>
                </button>
              )}
              {post.coupons?.length > 0 && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-teal-50 rounded-full">
                  <Gift className="w-4 h-4 text-teal-500" />
                  <span className="text-sm text-teal-600">
                    {post.coupons.length} Coupon(s)
                  </span>
                </div>
              )}
            </div>

            {post.likes && post.likes.length > 0 && (
              <div className="mt-4">
                <div className="bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-teal-500 h-full transition-all duration-500"
                    style={{ width: `${(post.likes.length / 15) * 100}%` }}
                  />
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  {15 - post.likes.length} more likes needed
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
  // const renderInquiries = () => {
  //   if (loadingInquiries) {
  //     return (
  //       <div className="flex justify-center items-center h-64">
  //         <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
  //       </div>
  //     );
  //   }

  //   return (
  //     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  //       {inquiries.map((inquiry) => (
  //         <div
  //           key={inquiry.id}
  //           className="bg-white rounded-xl shadow-lg overflow-hidden transition-transform hover:scale-105"
  //         >
  //           <div className="p-6">
  //             <div className="flex items-center justify-between mb-4">
  //               <span className="text-sm text-gray-500">
  //                 {new Date(inquiry.createdAt).toLocaleDateString()}
  //               </span>
  //               <div className="flex items-center space-x-2">
  //                 {inquiry.product && (
  //                   <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
  //                     Product Inquiry
  //                   </span>
  //                 )}
  //                 <button
  //                   onClick={() => {
  //                     if (
  //                       window.confirm(
  //                         "Are you sure you want to delete this inquiry?"
  //                       )
  //                     ) {
  //                       handleDeleteInquiry(inquiry.id);
  //                     }
  //                   }}
  //                   className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
  //                 >
  //                   <Trash2 className="w-4 h-4" />
  //                 </button>
  //               </div>
  //             </div>

  //             <div className="mb-4">
  //               <h3 className="font-semibold text-gray-800 mb-2">
  //                 From: {inquiry.sender.email}
  //               </h3>
  //               <p className="text-gray-600">{inquiry.message}</p>
  //             </div>

  //             {inquiry.product && (
  //               <div className="border-t border-gray-100 pt-4">
  //                 <div className="flex items-center space-x-4">
  //                   <img
  //                     src={`http://localhost:3000${inquiry.product.image}`}
  //                     alt={inquiry.product.name}
  //                     className="w-16 h-16 object-cover rounded-lg"
  //                   />
  //                   <div>
  //                     <h4 className="font-medium text-gray-800">
  //                       {inquiry.product.name}
  //                     </h4>
  //                     <p className="text-sm text-gray-500">
  //                       {inquiry.product.category}
  //                     </p>
  //                   </div>
  //                 </div>
  //               </div>
  //             )}

  //             <div className="mt-4">
  //               <button
  //                 onClick={() => {
  //                   const mailtoLink = `mailto:${
  //                     inquiry.sender.email
  //                   }?subject=Re: Product Inquiry&body=Hi, thank you for your inquiry about ${
  //                     inquiry.product?.name || "our product"
  //                   }.`;
  //                   window.location.href = mailtoLink;
  //                 }}
  //                 className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
  //               >
  //                 <Mail className="w-4 h-4" />
  //                 Respond via Email
  //               </button>
  //             </div>
  //           </div>
  //         </div>
  //       ))}
  //     </div>
  //   );
  // };
  const renderInquiries = () => {
    if (loadingInquiries) {
      return (
        <div className="flex justify-center items-center h-64">
          <div className="w-10 h-10 border-3 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      );
    }
    if (inquiries.length === 0) {
      return (
        <>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <h2 className="text-2xl font-semibold text-gray-800">Inquiries</h2>
          </div>
          <div className="min-h-[400px] flex items-center justify-center">
            <div className="text-center">
              <div className="bg-gray-50 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                <MessageSquare className="w-12 h-12 text-teal-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                No Inquiries Yet
              </h3>
              <p className="text-gray-500">
                You'll see customer inquiries here when they arrive
              </p>
            </div>
          </div>
        </>
      );
    }
    return (
      <>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800">Inquiries</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {inquiries.map((inquiry) => (
            <div
              key={inquiry.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden transition-all hover:shadow-xl"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-sm text-gray-500">
                    {new Date(inquiry.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex items-center gap-3">
                    {inquiry.product && (
                      <span className="px-3 py-1.5 bg-teal-50 text-teal-600 rounded-full text-sm font-medium">
                        Product Inquiry
                      </span>
                    )}
                    <button
                      onClick={() => {
                        if (
                          window.confirm(
                            "Are you sure you want to delete this inquiry?"
                          )
                        ) {
                          handleDeleteInquiry(inquiry.id);
                        }
                      }}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="bg-gray-50 px-4 py-3 rounded-xl">
                    <h3 className="font-medium text-gray-700 mb-1">
                      From: {inquiry.sender.email}
                    </h3>
                    <p className="text-gray-600">{inquiry.message}</p>
                  </div>

                  {inquiry.product && (
                    <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                      <img
                        src={`http://localhost:3000${inquiry.product.image}`}
                        alt={inquiry.product.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div>
                        <h4 className="font-medium text-gray-800 mb-1">
                          {inquiry.product.name}
                        </h4>
                        <p className="text-sm text-gray-500">
                          {inquiry.product.category}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => {
                    const mailtoLink = `mailto:${
                      inquiry.sender.email
                    }?subject=Re: Product Inquiry&body=Hi, thank you for your inquiry about ${
                      inquiry.product?.name || "our product"
                    }.`;
                    window.location.href = mailtoLink;
                  }}
                  className="w-full px-4 py-3 bg-teal-500 text-white rounded-full hover:bg-teal-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  Respond via Email
                </button>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  };
  // const renderCouponModal = () =>
  //   showCouponForm &&
  //   selectedPost && (
  //     <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
  //       <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
  //         <div className="flex justify-between items-center mb-4">
  //           <h3 className="text-lg font-semibold">Create Coupon</h3>
  //           <button
  //             onClick={() => {
  //               setShowCouponForm(false);
  //               setSelectedPost(null);
  //             }}
  //             className="text-gray-500 hover:text-gray-700"
  //           >
  //             <X className="w-6 h-6" />
  //           </button>
  //         </div>
  //         <CouponForm
  //           post={selectedPost}
  //           onCouponCreated={handleCouponCreated}
  //         />
  //       </div>
  //     </div>
  //   );
  const renderCouponModal = () =>
    showCouponForm &&
    selectedPost && (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start md:items-center justify-center z-50 p-0 md:p-4 overflow-y-auto">
        <div className="bg-white w-full md:rounded-2xl shadow-xl md:max-w-lg mt-0 md:mt-auto">
          <div className="p-4 md:p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-800">
                Create Coupon
              </h3>
              <button
                onClick={() => {
                  setShowCouponForm(false);
                  setSelectedPost(null);
                }}
                className="p-2 text-gray-500 hover:bg-gray-50 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <CouponForm
              post={selectedPost}
              onCouponCreated={handleCouponCreated}
            />
          </div>
        </div>
      </div>
    );
  const renderStats = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {[
        { label: "Total Posts", value: stats?.totalPosts || 0 },
        {
          label: "Average Rating",
          value: (
            <div className="flex items-center">
              <span>{(stats?.averageRating || 0).toFixed(1)}</span>
              <span className="text-yellow-400 ml-1">★</span>
            </div>
          ),
        },
        { label: "Recent Posts", value: stats?.recentPosts || 0 },
      ].map((stat, index) => (
        <div
          key={index}
          className="bg-white rounded-2xl shadow-lg p-6 transition-all hover:shadow-xl"
        >
          <h3 className="text-sm font-medium text-gray-600 mb-2">
            {stat.label}
          </h3>
          <div className="text-3xl font-bold text-gray-900">
            {typeof stat.value === "object" ? stat.value : stat.value}
          </div>
        </div>
      ))}
    </div>
  );
  const handleDeleteProduct = async (productId) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        const token = localStorage.getItem("token");
        await axios.delete(`http://localhost:3000/api/products/${productId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        fetchProducts(); // Refresh the products list
        setSuccess("Product deleted successfully");
      } catch (err) {
        console.error("Failed to delete product:", err);
        setError("Failed to delete product");
      }
    }
  };

  const renderProductCards = () => (
    <>
      {myProducts.length === 0 ? (
        <div className="min-h-[400px] flex items-center justify-center">
          <div className="text-center">
            <div className="bg-gray-50 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
              <Package className="w-12 h-12 text-teal-500" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              No Products Yet
            </h3>
            <p className="text-gray-500 mb-6">
              Start by adding your first product
            </p>
            <button
              onClick={() => handleTabChange("upload")}
              className="inline-flex items-center gap-2 px-6 py-3 bg-teal-500 text-white rounded-full hover:bg-teal-600 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-2xl shadow-lg overflow-hidden transition-all hover:shadow-xl"
            >
              <div className="relative">
                <img
                  src={`http://localhost:3000${product.image}`}
                  alt={product.name}
                  className="w-full h-64 object-contain object-fit p-2"
                />
                <div className="absolute top-4 right-4 flex gap-2">
                  <button
                    onClick={() => handleEditProduct(product)}
                    className="p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors"
                  >
                    <Edit className="w-4 h-4 text-gray-700" />
                  </button>
                  <button
                    onClick={() => handleDeleteProduct(product.id)}
                    className="p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-gray-700" />
                  </button>
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">
                  {product.name}
                </h3>
                <div className="flex items-center mb-4 px-3 py-1.5 bg-gray-50 text-gray-600 rounded-full w-fit">
                  <Tag className="w-4 h-4 mr-2 text-teal-500" />
                  <span className="text-sm">{product.category}</span>
                </div>
                <p className="text-gray-600 text-sm mb-4">
                  {product.description}
                </p>
                <div className="text-sm text-gray-500">
                  Added on: {new Date(product.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        "http://localhost:3000/api/products/retailer",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setMyProducts(response.data);
    } catch (err) {
      console.error("Failed to fetch products:", err);
      setError("Failed to fetch products");
    }
  };

  // Add this useEffect
  useEffect(() => {
    if (activeTab === "myProducts") {
      fetchProducts();
    }
  }, [activeTab]);

  return (
    // <div className="min-h-screen bg-gray-50">
    //   {/* Modern Elevated Navbar */}
    //   <nav className="bg-white shadow-lg fixed w-full top-0 z-50">
    //     <div className="max-w-7xl mx-auto px-4">
    //       <div className="flex justify-between h-16">
    //         <div className="flex items-center">
    //           <button
    //             onClick={() => setIsMenuOpen(!isMenuOpen)}
    //             className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 md:hidden"
    //           >
    //             {isMenuOpen ? (
    //               <X className="h-6 w-6" />
    //             ) : (
    //               <Menu className="h-6 w-6" />
    //             )}
    //           </button>
    //           <div className="flex-shrink-0 flex items-center">
    //             <span className="text-2xl font-bold text-blue-600">
    //               Retailer Dashboard
    //             </span>
    //           </div>
    //         </div>

    //         {/* Desktop Navigation */}
    //         <div className="hidden md:flex md:items-center md:space-x-4">
    //           {navTabs.map((tab) => (
    //             <button
    //               key={tab.id}
    //               onClick={() => handleTabChange(tab.id)}
    //               className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
    //                 activeTab === tab.id
    //                   ? "bg-black-100 text-blue-700"
    //                   : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
    //               }`}
    //             >
    //               {tab.label}
    //             </button>
    //           ))}
    //         </div>

    //         <div className="flex items-center space-x-4">
    //           <button
    //             onClick={() => {
    //               navigate("/logout");
    //             }}
    //             className="p-2 rounded-full text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
    //           >
    //             Logout
    //           </button>
    //         </div>
    //       </div>
    //     </div>

    //     {/* Mobile Navigation */}
    //     <div
    //       className={`${
    //         isMenuOpen ? "block" : "hidden"
    //       } md:hidden bg-white border-t border-gray-200`}
    //     >
    //       <div className="px-2 pt-2 pb-3 space-y-1">
    //         {navTabs.map((tab) => (
    //           <button
    //             key={tab.id}
    //             onClick={() => {
    //               handleTabChange(tab.id);
    //               setIsMenuOpen(false);
    //             }}
    //             className={`block px-3 py-2 rounded-md text-base font-medium w-full text-left ${
    //               activeTab === tab.id
    //                 ? "bg-black-100 text-blue-700"
    //                 : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
    //             }`}
    //           >
    //             {tab.label}
    //           </button>
    //         ))}
    //       </div>
    //     </div>
    //   </nav>

    //   {/* Main Content */}
    //   <main className="max-w-[1380px] mx-auto pt-20 pb-6 px-4">
    //     {error && (
    //       <div className="mb-4 p-4 bg-red-50 rounded-lg border border-red-200">
    //         <p className="text-red-700">{error}</p>
    //       </div>
    //     )}

    //     <div className="mt-6">
    //       {activeTab === "requests" && (
    //         <div className="min-h-[400px] flex items-center justify-center">
    //           {requests.length === 0 ? (
    //             <div className="text-center">
    //               <div className="bg-gray-50 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
    //                 <Search className="w-12 h-12 text-teal-500" />
    //               </div>
    //               <h3 className="text-xl font-semibold text-gray-800 mb-2">
    //                 No Requests Found
    //               </h3>
    //               <p className="text-gray-500">
    //                 You don't have any pending requests at the moment
    //               </p>
    //             </div>
    //           ) : (
    //             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
    //               {requests.map((request) => (
    //                 <div
    //                   key={request.id}
    //                   className="bg-white rounded-2xl shadow-lg overflow-hidden transition-all hover:shadow-xl"
    //                 >
    //                   <div className="flex flex-col md:flex-row">
    //                     <div className="w-full md:w-2/5 h-56 md:h-auto p-4">
    //                       <img
    //                         src={`http://localhost:3000${request?.request?.product?.image}`}
    //                         alt={request?.product?.name}
    //                         className="w-full h-full object-contain rounded-xl"
    //                       />
    //                     </div>

    //                     <div className="w-full md:w-3/5 p-6">
    //                       <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-4">
    //                         <h2 className="text-xl font-semibold text-gray-800">
    //                           {request?.request?.product?.name}
    //                         </h2>
    //                         <div className="flex items-center gap-3">
    //                           <span
    //                             className={`px-4 py-1.5 rounded-full text-sm font-medium ${
    //                               request.status === "pending"
    //                                 ? "bg-amber-50 text-amber-600"
    //                                 : request.status === "accepted"
    //                                 ? "bg-teal-50 text-teal-600"
    //                                 : "bg-red-50 text-red-600"
    //                             }`}
    //                           >
    //                             {request.status}
    //                           </span>
    //                           <button
    //                             onClick={() =>
    //                               handleDeleteRequest(request.requestId)
    //                             }
    //                             className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
    //                           >
    //                             <Trash2 size={20} />
    //                           </button>
    //                         </div>
    //                       </div>

    //                       {request.status === "accepted" && (
    //                         <ChatComponent
    //                           requestId={request.requestId}
    //                           retailerRequestId={request.id}
    //                         />
    //                       )}

    //                       {request.status === "pending" && (
    //                         <div className="flex gap-3 mt-6">
    //                           <button
    //                             className="flex-1 bg-teal-500 text-white px-6 py-2.5 rounded-full hover:bg-teal-600 transition-colors"
    //                             onClick={() =>
    //                               handleRequest(request.requestId, "accept")
    //                             }
    //                           >
    //                             Accept
    //                           </button>
    //                           <button
    //                             className="flex-1 bg-red-500 text-white px-6 py-2.5 rounded-full hover:bg-red-600 transition-colors"
    //                             onClick={() =>
    //                               handleRequest(request.requestId, "reject")
    //                             }
    //                           >
    //                             Reject
    //                           </button>
    //                         </div>
    //                       )}
    //                     </div>
    //                   </div>
    //                 </div>
    //               ))}
    //             </div>
    //           )}
    //         </div>
    //       )}

    //       {activeTab === "posts" &&
    //         (posts.length === 0 ? (
    //           <div className="text-center py-12">
    //             <div className="bg-gray-50 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
    //               <Search className="w-12 h-12 text-teal-500" />
    //             </div>
    //             <h3 className="text-xl font-semibold text-gray-800 mb-2">
    //               No Posts Found
    //             </h3>
    //             <p className="text-gray-500">
    //               Start creating posts to see them here
    //             </p>
    //           </div>
    //         ) : (
    //           <>
    //             {renderStats()}
    //             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    //               {posts.map((post) => renderPostCard(post))}
    //             </div>
    //           </>
    //         ))}
    //       {/* Inside your main content div */}
    //       {activeTab === "myProducts" && (
    //         <div className="space-y-6">
    //           <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
    //             <h2 className="text-2xl font-semibold text-gray-800">
    //               My Products
    //             </h2>
    //             <button
    //               onClick={() => handleTabChange("upload")}
    //               className="inline-flex items-center gap-2 px-6 py-3 bg-teal-500 text-white rounded-full hover:bg-teal-600 transition-colors"
    //             >
    //               <Plus className="w-4 h-4" />
    //               <span>Add New Product</span>
    //             </button>
    //           </div>

    //           {renderProductCards()}
    //         </div>
    //       )}

    //       {activeTab === "inquiries" && renderInquiries()}

    //       {activeTab === "analytics" && (
    //         <Analytics posts={posts} requests={requests} />
    //       )}
    //       {activeTab === "ownAds" && (
    //         <AdRetailerDisplay handleTabChange={handleTabChange} />
    //       )}
    //       {activeTab === "ads" && <AdForm />}
    //       {activeTab === "coupons" && (
    //         <>
    //           {renderCouponStats()}
    //           {renderCoupons()}
    //         </>
    //       )}
    //       {activeTab === "upload" && <ProductUploadForm />}
    //     </div>
    //   </main>
    //   {renderCouponModal()}
    //   {showEditModal && editingProduct && (
    //     <EditProductModal
    //       product={editingProduct}
    //       onClose={() => {
    //         setShowEditModal(false);
    //         setEditingProduct(null);
    //       }}
    //       onUpdate={() => {
    //         // Refresh the products list
    //         const token = localStorage.getItem("token");
    //         axios
    //           .get("http://localhost:3000/api/products/retailer", {
    //             headers: { Authorization: `Bearer ${token}` },
    //           })
    //           .then((response) => {
    //             setMyProducts(response.data);
    //             setSuccess("Product updated successfully");

    //             // Clear success message after 3 seconds
    //             setTimeout(() => {
    //               setSuccess("");
    //             }, 3000);
    //           })
    //           .catch((err) => {
    //             console.error("Failed to refresh products:", err);
    //             setError("Failed to refresh products");
    //           });
    //       }}
    //     />
    //   )}
    // </div>

    //start
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col fixed h-full bg-white shadow-lg">
        <div className="flex flex-col flex-1">
          {/* Profile Section */}
          <div className="px-4 py-6 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center">
                <User className="w-5 h-5 text-teal-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">
                  Retailer Dashboard
                </h3>
                <p className="text-sm text-gray-500">Online</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1">
            {navTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-teal-50 text-teal-600"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                {tab.id === "requests" && <MessageSquare className="w-4 h-4" />}
                {tab.id === "posts" && <FileText className="w-4 h-4" />}
                {tab.id === "ads" && <Target className="w-4 h-4" />}
                {tab.id === "analytics" && <BarChart2 className="w-4 h-4" />}
                {tab.id === "ownAds" && <Star className="w-4 h-4" />}
                {tab.id === "coupons" && <Gift className="w-4 h-4" />}
                {tab.id === "upload" && <Upload className="w-4 h-4" />}
                {tab.id === "myProducts" && <Package className="w-4 h-4" />}
                {tab.id === "inquiries" && <Mail className="w-4 h-4" />}
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Logout Button */}
          <div className="p-4 border-t border-gray-100">
            <button
              onClick={() => navigate("/logout")}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Button */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white shadow-sm">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-xl font-semibold text-gray-800">
            Retailer Dashboard
          </h1>
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-2 rounded-xl text-gray-600 hover:bg-gray-50"
          >
            {isMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setIsMenuOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-lg">
            {/* Mobile nav content - same as desktop sidebar */}
            <div className="flex flex-col h-full">
              <div className="px-4 py-6 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center">
                    <User className="w-5 h-5 text-teal-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">
                      Retailer Dashboard
                    </h3>
                    <p className="text-sm text-gray-500">Online</p>
                  </div>
                </div>
              </div>

              <nav className="flex-1 p-4 space-y-1">
                {/* Same navigation buttons as desktop */}
                {navTabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      handleTabChange(tab.id);
                      setIsMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? "bg-teal-50 text-teal-600"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {/* Same icons as desktop */}
                    {tab.label}
                  </button>
                ))}
              </nav>

              <div className="p-4 border-t border-gray-100">
                <button
                  onClick={() => navigate("/logout")}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 md:ml-64">
        <main className="p-4 md:p-8 mt-16 md:mt-0">
          {/* {error && (
            <div className="mb-6 p-4 bg-red-50 rounded-xl text-red-600">
              {error}
            </div>
          )} */}

          <div className="h-full">
            {/* {activeTab === "requests" && (
              <>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  <h2 className="text-2xl font-semibold text-gray-800">
                    Product Request
                  </h2>
                </div>
                <div className="min-h-[400px] flex items-center justify-center">
                  {requests.length === 0 ? (
                    <div className="text-center">
                      <div className="bg-gray-50 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                        <Search className="w-12 h-12 text-teal-500" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">
                        No Requests Found
                      </h3>
                      <p className="text-gray-500">
                        You don't have any pending requests at the moment
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                      {requests.map((request) => (
                        <div
                          key={request.id}
                          className="bg-white rounded-2xl shadow-lg overflow-hidden transition-all hover:shadow-xl"
                        >
                          <div className="flex flex-col md:flex-row">
                            <div className="w-full md:w-2/5 h-56 md:h-auto p-4">
                              <img
                                src={`http://localhost:3000${request?.request?.product?.image}`}
                                alt={request?.product?.name}
                                className="w-full h-full object-contain rounded-xl"
                              />
                            </div>

                            <div className="w-full md:w-3/5 p-6">
                              <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-4">
                                <h2 className="text-xl font-semibold text-gray-800">
                                  {request?.request?.product?.name}
                                </h2>
                                <div className="flex items-center gap-3">
                                  <span
                                    className={`px-4 py-1.5 rounded-full text-sm font-medium ${
                                      request.status === "pending"
                                        ? "bg-amber-50 text-amber-600"
                                        : request.status === "accepted"
                                        ? "bg-teal-50 text-teal-600"
                                        : "bg-red-50 text-red-600"
                                    }`}
                                  >
                                    {request.status}
                                  </span>
                                  <button
                                    onClick={() =>
                                      handleDeleteRequest(request.requestId)
                                    }
                                    className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                  >
                                    <Trash2 size={20} />
                                  </button>
                                </div>
                              </div>

                              {request.status === "accepted" && (
                                <ChatComponent
                                  requestId={request.requestId}
                                  retailerRequestId={request.id}
                                />
                              )}

                              {request.status === "pending" && (
                                <div className="flex gap-3 mt-6">
                                  <button
                                    className="flex-1 bg-teal-500 text-white px-6 py-2.5 rounded-full hover:bg-teal-600 transition-colors"
                                    onClick={() =>
                                      handleRequest(request.requestId, "accept")
                                    }
                                  >
                                    Accept
                                  </button>
                                  <button
                                    className="flex-1 bg-red-500 text-white px-6 py-2.5 rounded-full hover:bg-red-600 transition-colors"
                                    onClick={() =>
                                      handleRequest(request.requestId, "reject")
                                    }
                                  >
                                    Reject
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )} */}
            {activeTab === "requests" && (
              <>
              <div className="w-full px-4 py-4">
                <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0">
                  <h2 className="text-2xl font-semibold text-gray-800 w-full lg:w-auto">
                    Product Request
                  </h2>

                    <div className="flex flex-col sm:flex-row items-center w-full lg:w-auto space-y-4 sm:space-y-0 sm:space-x-4">
                      <div className="relative w-full sm:w-64" ref={dropdownRef}>
                        <button onClick={() => setIsOpen(!isOpen)} 
                        className="w-full px-4 h-10 text-gray-700 border border-gray-200 rounded-full focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 bg-white flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-gray-400 pointer-events-none" />
                            <span className="text-sm">{selectedOption}</span>
                          </div>
                          <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isOpen ? 'transform rotate-180' : ''}`}
                          />
                        </button>

                        {isOpen && (
                          <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg">
                            <ul className="py-1">
                              {options.map((option) => (
                                <li
                                  key={option}
                                  className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                                  onClick={() => handleSelect(option)}
                                >
                                  {option}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                      <div className="relative w-full sm:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                        <input
                          type="text"
                          placeholder="Search by product or customer..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full px-4 h-10 pl-12 pr-4 text-gray-700 border border-gray-200 rounded-full focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="min-h-[400px] flex items-center justify-center">
                  {filteredRequestss.length === 0 ? (
                    <div className="text-center">
                      <div className="bg-gray-50 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                        <Search className="w-12 h-12 text-teal-500" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">
                        No Requests Found
                      </h3>
                      <p className="text-gray-500">
                        You don't have any pending requests at the moment
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                      {filteredRequestss.map((request) => (
                        <div
                          key={request.id}
                          className="bg-white rounded-2xl shadow-lg overflow-hidden transition-all hover:shadow-xl h-full"
                        >
                          {request.status === "pending" ? (
                            <div className="flex flex-col h-full">
                              <div className="p-4 border-b border-gray-100">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <h2 className="text-xl font-semibold text-gray-800">
                                      {request?.request?.product?.name}
                                    </h2>
                                    <div className="flex flex-wrap items-center gap-2 mt-1 px-3 sm:px-4 py-1.5 bg-teal-50 rounded-full text-sm">
                                      <span className="text-gray-500 whitespace-nowrap">
                                        Expected Price:
                                      </span>
                                      <span className="font-medium text-teal-600 whitespace-nowrap">
                                        ₹{request?.request?.expectedPrice || 0}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <span className="px-4 py-1.5 bg-amber-50 text-amber-600 rounded-full text-sm font-medium">
                                      {request.status}
                                    </span>
                                    <button
                                      onClick={() =>
                                        handleDeleteRequest(request?.requestId)
                                      }
                                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                    >
                                      <Trash2 size={18} />
                                    </button>
                                  </div>
                                </div>
                              </div>

                              <div className="p-4 bg-gray-50">
                                <img
                                  src={`http://localhost:3000${request?.request?.product?.image}`}
                                  alt={request?.product?.name}
                                  className="w-full h-48 object-contain rounded-xl"
                                />
                              </div>

                              <div className="flex-1 p-6 flex flex-col">
                                <div className="mb-6">
                                  <p className="text-sm text-gray-500">
                                    Customer:{" "}
                                    {request?.request?.customer?.email}
                                  </p>
                                  <p className="text-sm text-gray-500 mt-2">
                                    Request Date:{" "}
                                    {new Date(
                                      request.createdAt
                                    ).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="flex gap-3 mt-auto">
                                  <button
                                    className="flex-1 bg-teal-500 text-white px-6 py-2.5 rounded-full hover:bg-teal-600 transition-colors"
                                    onClick={() =>
                                      handleRequest(request.requestId, "accept")
                                    }
                                  >
                                    Accept
                                  </button>
                                  <button
                                    className="flex-1 bg-red-500 text-white px-6 py-2.5 rounded-full hover:bg-red-600 transition-colors"
                                    onClick={() =>
                                      handleRequest(request.requestId, "reject")
                                    }
                                  >
                                    Reject
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            // Accepted Card Design
                            <div className="flex flex-col md:flex-row h-full">
                              <div className="w-full md:w-2/5 h-56 md:h-auto p-4">
                                <img
                                  src={`http://localhost:3000${request?.request?.product?.image}`}
                                  alt={request?.product?.name}
                                  className="w-full h-full object-contain rounded-xl"
                                />
                              </div>

                              <div className="w-full md:w-3/5 p-6">
                                <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-4">
                                  <div>
                                    <h2 className="text-xl font-semibold text-gray-800">
                                      {request?.request?.product?.name}
                                    </h2>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className="text-sm text-gray-500 whitespace-nowrap">
                                        Expected Price:
                                      </span>
                                      <span className="text-sm font-medium text-gray-700 whitespace-nowrap">
                                        ₹{request?.request?.expectedPrice || 0}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <span className="px-4 py-1.5 bg-teal-50 text-teal-600 rounded-full text-sm font-medium">
                                      {request.status}
                                    </span>
                                    <button
                                      onClick={() =>
                                        handleDeleteRequest(request.id)
                                      }
                                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                                    >
                                      <Trash2 size={18} />
                                    </button>
                                  </div>
                                </div>

                                {request.status === "accepted" ? (
                                  <ChatComponent
                                    requestId={request.requestId}
                                    retailerRequestId={request.id}
                                  />
                                ) : (
                                  <div className="text-center">
                                    <div className="bg-gray-50 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                                      <Search className="w-6 h-6 text-teal-500" />
                                    </div>
                                    <h3 className="text-xl font-semibold text-gray-800 mb-2">
                                      No Requests Found
                                    </h3>
                                    <p className="text-gray-500">
                                      You don't have any pending requests at the
                                      moment
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
            {activeTab === "posts" &&
              (posts.filter((post) => post.isDeleted !== true).length === 0 ? (
                <>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <h2 className="text-2xl font-semibold text-gray-800">
                      Product Posts
                    </h2>
                  </div>
                  <div className="text-center py-12">
                    <div className="bg-gray-50 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                      <Search className="w-12 h-12 text-teal-500" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800 mb-2">
                      No Posts Found
                    </h3>
                    <p className="text-gray-500">
                      Start creating posts to see them here
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <h2 className="text-2xl font-semibold text-gray-800">
                      Product Posts
                    </h2>
                  </div>
                  {renderStats()}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {posts.map((post) => renderPostCard(post))}
                  </div>
                </>
              ))}
            {/* Inside your main content div */}
            {activeTab === "myProducts" && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  <h2 className="text-2xl font-semibold text-gray-800">
                    My Products
                  </h2>
                  <button
                    onClick={() => handleTabChange("upload")}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-teal-500 text-white rounded-full hover:bg-teal-600 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Product</span>
                  </button>
                </div>

                {renderProductCards()}
              </div>
            )}

            {activeTab === "inquiries" && renderInquiries()}

            {activeTab === "analytics" && (
              <Analytics posts={posts} requests={requests} />
            )}
            {activeTab === "ownAds" && (
              <AdRetailerDisplay handleTabChange={handleTabChange} />
            )}
            {activeTab === "ads" && <AdForm />}
            {activeTab === "coupons" && (
              <>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  <h2 className="text-2xl font-semibold text-gray-800">
                    Coupons
                  </h2>
                </div>
                {renderCouponStats()}
                {renderCoupons()}
              </>
            )}
            {activeTab === "upload" && <ProductUploadForm />}
          </div>
        </main>
      </div>
      {renderCouponModal()}
      {showEditModal && editingProduct && (
        <EditProductModal
          product={editingProduct}
          onClose={() => {
            setShowEditModal(false);
            setEditingProduct(null);
          }}
          onUpdate={() => {
            // Refresh the products list
            const token = localStorage.getItem("token");
            axios
              .get("http://localhost:3000/api/products/retailer", {
                headers: { Authorization: `Bearer ${token}` },
              })
              .then((response) => {
                setMyProducts(response.data);
                setSuccess("Product updated successfully");

                // Clear success message after 3 seconds
                setTimeout(() => {
                  setSuccess("");
                }, 3000);
              })
              .catch((err) => {
                console.error("Failed to refresh products:", err);
                setError("Failed to refresh products");
              });
          }}
        />
      )}
    </div>
  );
};

export default RetailerDashboard;
