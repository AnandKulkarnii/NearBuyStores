import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Navigation,
  MessageSquare,
  ArrowLeft,
  Package,
  Store,
  Search,
  // Calendar,
  // ChevronDown,
} from "lucide-react";

const RetailerProducts = () => {
  const { retailerId, retailerName } = useParams();
  const navigate = useNavigate();
  const [retailer, setRetailer] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sendingInquiry, setSendingInquiry] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [inquiryStatus, setInquiryStatus] = useState({
    show: false,
    message: "",
    isError: false,
  });
  // const [isOpen, setIsOpen] = useState(false);
  // const [selectedOption, setSelectedOption] = useState('All Time');
  // const [filteredRequests, setFilteredRequests] = useState()
  // const dropdownRef = useRef(null);

  // const options = [
  //   'All Time',
  //   'Today',
  //   'This Week',
  //   'This Month',
  //   'This Quarter',
  //   'This Year'
  // ];
  // useEffect(() => {
  //   const handleClickOutside = (event) => {
  //     if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
  //       setIsOpen(false);
  //     }
  //   };

  //   document.addEventListener('mousedown', handleClickOutside);
  //   return () => document.removeEventListener('mousedown', handleClickOutside);
  // }, []);

  // const getLocalDate = (dateString) => {
  //   const date = new Date(dateString);
  //   return new Date(date.getTime() - (date.getTimezoneOffset() * 60000));
  // };

  // const handleSelect = (option) => {
  //   setSelectedOption(option);
  //   setIsOpen(false);

  //   const now = new Date();
  //   let startDate = new Date();
  //   let dayOfWeek, quarter;

  //   // Convert to local timezone
  //   now.setHours(23, 59, 59, 999);

  //   switch (option) {
  //     case 'Today':
  //       startDate.setHours(0, 0, 0, 0);
  //       break;

  //     case 'This Week':
  //       // Get the first day of current week (Sunday)
  //       dayOfWeek = now.getDay();
  //       startDate = new Date(now);
  //       startDate.setDate(now.getDate() - dayOfWeek);
  //       startDate.setHours(0, 0, 0, 0);
  //       break;

  //     case 'This Month':
  //       startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  //       break;

  //     case 'This Quarter':
  //       quarter = Math.floor(now.getMonth() / 3);
  //       startDate = new Date(now.getFullYear(), quarter * 3, 1, 0, 0, 0, 0);
  //       break;

  //     case 'This Year':
  //       startDate = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
  //       break;

  //     default: // All Time
  //       setFilteredRequests(products);
  //       return;
  //   }

  //   const filtered = products.filter(request => {
  //     // Convert createdAt to local timezone for comparison
  //     const createdAt = getLocalDate(request.request.createdAt);
  //     return createdAt >= startDate && createdAt <= now;
  //   });

  //   setFilteredRequests(filtered);

  //   // Optional: Log the date ranges for debugging
  //   console.log('Date Range:', {
  //     option,
  //     startDate: startDate.toISOString(),
  //     endDate: now.toISOString(),
  //     filteredCount: filtered.length,
  //     totalCount: products.length
  //   });
  // };

  useEffect(() => {
    const fetchRetailerAndProducts = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        // Fetch retailer details
        // const retailerResponse = await axios.get(
        //   `http://localhost:3000/api/posts/retailer/${retailerId}`,
        //   {
        //     headers: { Authorization: `Bearer ${token}` },
        //   }
        // );

        // Fetch retailer products
        const productsResponse = await axios.get(
          `http://localhost:3000/api/getProducts/by-retailer/${retailerId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        // setRetailer(retailerResponse.data);
        setProducts(productsResponse.data);
      } catch (err) {
        setError("Failed to fetch retailer information");
      } finally {
        setLoading(false);
      }
    };

    fetchRetailerAndProducts();
  }, [retailerId]);

  const filteredProducts = products.filter(product => {
    if (!searchQuery.trim()) return true;

    const searchTerm = searchQuery.toLowerCase();
    return (
      product.name.toLowerCase().includes(searchTerm) ||
      product.description.toLowerCase().includes(searchTerm) ||
      product.category.toLowerCase().includes(searchTerm)
    );
  });

  const handleInquiry = async (productId, productName) => {
    try {
      setSendingInquiry(true);
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:3000/api/inquiries/create",
        {
          receiverId: parseInt(retailerId),
          message: `Hi, I'm interested in your product: ${productName}. Could you provide more information?`,
          productId: productId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      setInquiryStatus({
        show: true,
        message: "Inquiry sent successfully!",
        isError: false,
      });

      setTimeout(() => {
        setInquiryStatus({ show: false, message: "", isError: false });
      }, 3000);
    } catch (err) {
      setInquiryStatus({
        show: true,
        message: "Failed to send inquiry",
        isError: true,
      });
    } finally {
      setSendingInquiry(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // if (error) {
  //   return (
  //     <div className="bg-red-100 text-red-700 p-4 rounded-lg">{error}</div>
  //   );
  // }

  return (
    // <div className="container mx-auto px-4 py-6">
    //   {/* Header */}
    //   <div className="flex items-center justify-between mb-6">
    //     <button
    //       onClick={() => navigate(-1)}
    //       className="flex items-center text-gray-600 hover:text-gray-800"
    //     >
    //       <ArrowLeft className="w-5 h-5 mr-2" />
    //       Back to Retailers
    //     </button>

    //     {retailer?.address && (
    //       <button
    //         onClick={() => {
    //           const userLat = localStorage.getItem("lat");
    //           const userLng = localStorage.getItem("lng");
    //           const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${encodeURIComponent(
    //             retailer.address
    //           )}`;
    //           window.open(googleMapsUrl, "_blank");
    //         }}
    //         className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
    //       >
    //         <Navigation className="w-4 h-4" />
    //         Get Directions
    //       </button>
    //     )}
    //   </div>

    //   {/* Retailer Info */}
    //   <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
    //     <h1 className="text-2xl font-semibold text-gray-800 mb-2">
    //       {retailer?.email}
    //     </h1>
    //     <p className="text-gray-600">{retailer?.address}</p>
    //   </div>

    //   {/* Status Messages */}
    //   {inquiryStatus.show && (
    //     <div
    //       className={`mb-6 p-4 rounded-lg ${
    //         inquiryStatus.isError
    //           ? "bg-red-100 text-red-800"
    //           : "bg-green-100 text-green-800"
    //       }`}
    //     >
    //       {inquiryStatus.message}
    //     </div>
    //   )}

    //   {/* Products Grid */}
    //   <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
    //     {products.map((product) => (
    //       <div
    //         key={product.id}
    //         className="bg-white rounded-lg shadow-sm overflow-hidden"
    //       >
    //         <div className="aspect-square">
    //           <img
    //             src={`http://localhost:3000${product.image}`}
    //             alt={product.name}
    //             className="w-full h-full object-cover"
    //           />
    //         </div>
    //         <div className="p-4">
    //           <h3 className="font-medium text-gray-800 mb-2">{product.name}</h3>
    //           <span className="inline-block px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
    //             {product.category}
    //           </span>
    //           <p className="text-sm text-gray-600 mt-2 line-clamp-2">
    //             {product.description}
    //           </p>
    //           <button
    //             onClick={() => handleInquiry(product.id, product.name)}
    //             disabled={sendingInquiry}
    //             className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    //           >
    //             <MessageSquare className="w-4 h-4" />
    //             {sendingInquiry ? "Sending..." : "Send Inquiry"}
    //           </button>
    //         </div>
    //       </div>
    //     ))}
    //   </div>

    //   {products.length === 0 && (
    //     <div className="text-center py-12 text-gray-500">
    //       No products available from this retailer
    //     </div>
    //   )}
    // </div>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Retailers
        </button>

        {retailer?.address && (
          <button
            onClick={() => {
              const userLat = localStorage.getItem("lat");
              const userLng = localStorage.getItem("lng");
              const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${encodeURIComponent(
                retailer.address
              )}`;
              window.open(googleMapsUrl, "_blank");
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-600 text-sm font-medium rounded-lg hover:bg-purple-100 transition-colors"
          >
            <Navigation className="w-4 h-4" />
            Get Directions
          </button>
        )}
      </div>

      {/* Retailer Info */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 mb-8">
        <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0 mb-4">
        <div className="flex flex-row justify-center items-center">
          <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center">
            <Store className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">
              {retailerName}
            </h1>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center w-full lg:w-auto space-y-4 sm:space-y-0 sm:space-x-4">
            {/* <div className="relative w-full sm:w-64" ref={dropdownRef}>
              <button onClick={() => setIsOpen(!isOpen)}
                className="w-full px-4 h-10 text-gray-700 border border-gray-200 rounded-full focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 bg-white flex items-center justify-between">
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
            </div> */}
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by product..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 h-10 pl-12 pr-4 text-gray-700 border border-gray-200 rounded-full focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Status Messages */}
      {inquiryStatus.show && (
        <div
          className={`mb-8 p-4 ${
            inquiryStatus.isError
              ? "bg-red-50 border border-red-100 text-red-600"
              : "bg-green-50 border border-green-100 text-green-600"
          } rounded-lg text-sm`}
        >
          {inquiryStatus.message}
        </div>
      )}

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-50 flex items-center justify-center">
            <Package className="w-8 h-8 text-purple-300" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Products Available
          </h3>
          <p className="text-sm text-gray-500 max-w-md mx-auto">
            This retailer hasn't added any products yet. Check back later!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-xl border border-gray-100 overflow-hidden group hover:shadow-lg transition-all duration-200"
            >
              <div className="aspect-square relative">
                <img
                  src={`http://localhost:3000${product.image}`}
                  alt={product.name}
                  className="w-full h-full object-contain p-3"
                />
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1.5 bg-purple-50 text-purple-600 text-xs font-medium rounded-full">
                    {product.category}
                  </span>
                </div>
              </div>

              <div className="p-5">
                <h3 className="font-medium text-gray-900 mb-2">
                  {product.name} 
                </h3>
                <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                  {product.description}
                </p>
                <button
                  onClick={() => handleInquiry(product.id, product.name)}
                  disabled={sendingInquiry}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  {sendingInquiry ? "Sending..." : "Send Inquiry"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RetailerProducts;
