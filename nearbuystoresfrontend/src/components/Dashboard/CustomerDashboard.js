import { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import ChatComponent from "../Chat/ChatComponent";
import ProductRequestForm from "../Product/ProductRequestForm";

function CustomerDashboard() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          "http://localhost:3000/api/requests/customer",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setRequests(response.data);
      } catch (err) {
        setError("Failed to fetch requests");
      }
    };

    fetchRequests();
  }, []);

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

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Customer Dashboard</h1>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {requests.map((request) => (
          <div key={request.id} className="border rounded-lg p-4 shadow-md">
            <img
              src={`http://localhost:3000${request.product.image}`}
              alt={request?.product?.name}
              style={{ maxWidth: '200px' }}
            />
            <h2 className="text-xl font-semibold mb-2">
              {request?.product?.name} - {request?.status}
            </h2>
            {request?.retailerRequests?.length > 0 && (
              <div className="mt-4">
                <h3 className="font-semibold mb-2">Retailer Requests:</h3>
                {request.retailerRequests.map((retailerRequest) => (
                  <div key={retailerRequest.id} className="mb-2">
                    <p>Retailer: {retailerRequest?.retailer?.name}</p>
                    {request?.status === "accepted" && (
                      <ChatComponent
                        requestId={request.id}
                        retailerRequestId={retailerRequest.id}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      <ProductRequestForm />
    </div>
  );
}

export default CustomerDashboard;