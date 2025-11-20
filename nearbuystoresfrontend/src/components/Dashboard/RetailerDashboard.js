import { useEffect, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import ChatComponent from "../Chat/ChatComponent";

function RetailerDashboard() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(
          "http://localhost:3000/api/requests/retailer",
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

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleRequest = async (requestId, action) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `http://localhost:3000/api/requests/${requestId}/${action}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const updatedRequest = response.data.updatedRequest;

      setRequests((prevRequests) =>
        prevRequests.map((req) =>
          req.id === updatedRequest.id ? updatedRequest : req
        )
      );
    } catch (err) {
      setError("Failed to update request");
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Retailer Dashboard</h1>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {requests.map((request) => (
          <div key={request.id} className="border rounded-lg p-4 shadow-md">
             <img
              src={`http://localhost:3000${request?.request?.product?.image}`}
              alt={request?.product?.name}
              style={{ maxWidth: '200px' }}
            />
            <h2 className="text-xl font-semibold mb-2">
              {request?.request?.product?.name} - {request.status}
            </h2>
            {request.status === "accepted" && (
              <ChatComponent
                requestId={request.id}
                retailerRequestId={request.id}
              />
            )}
            {request.status === "pending" && (
              <div className="mt-4 space-x-2">
                <button
                  className="bg-green-500 text-white px-4 py-2 rounded"
                  onClick={() => handleRequest(request.id, "accept")}
                >
                  Accept
                </button>
                <button
                  className="bg-red-500 text-white px-4 py-2 rounded"
                  onClick={() => handleRequest(request.id, "reject")}
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default RetailerDashboard;