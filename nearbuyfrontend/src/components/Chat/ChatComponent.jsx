import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { io } from "socket.io-client";

function ChatComponent({ requestId, retailerRequestId }) {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);
  const [socket, setSocket] = useState(null);

  // Fetch existing chat messages for the specific retailer request
  const fetchMessages = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `http://localhost:3000/api/chats/${requestId}/${retailerRequestId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setMessages(response.data);
    } catch (err) {
      setError("Failed to fetch messages");
    }
  }, [requestId, retailerRequestId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const newSocket = io("http://localhost:3000", {
      auth: { token },
    });

    setSocket(newSocket);

    // Join the chat room for this specific retailer request
    newSocket.emit("joinRoom", retailerRequestId);

    // Listen for incoming messages
    newSocket.on("newMessage", (newMessage) => {
      setMessages((prevMessages) => [...prevMessages, newMessage]);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [requestId, retailerRequestId]);
  // Send a new message
  const handleSend = async () => {
    if (message.trim() === "") return;

    try {
      const token = localStorage.getItem("token");
      // Send the message to the backend API
      const response = await axios.post(
        "http://localhost:3000/api/chats",
        { requestId, retailerRequestId, message },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setMessage("");
    } catch (err) {
      setError("Failed to send message");
    }
  };

  return (
    // <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-1">
    //   <h3 className="text-2xl font-semibold text-gray-800 mb-4">Chat</h3>

    //   {error && <p className="text-red-500 mb-2">{error}</p>}

    //   <div className="h-80 overflow-y-auto border border-gray-200 rounded-lg p-3 mb-4 bg-gray-50 space-y-3">
    //     <ul>
    //       {messages.map((msg) => (
    //         <li
    //           key={msg.id}
    //           className={`flex ${
    //             msg.sender?.isCurrentUser ? "justify-end" : "justify-start"
    //           }`}
    //         >
    //           <div className="max-w-xs">
    //             <p className="text-sm text-gray-500 mb-1">
    //               {msg.sender?.email || "Unknown"}
    //             </p>
    //             <div
    //               className={`p-2 rounded-lg ${
    //                 msg.sender?.isCurrentUser
    //                   ? "bg-black text-white text-right"
    //                   : "bg-gray-200 text-gray-900 text-left"
    //               }`}
    //             >
    //               {msg.message}
    //             </div>
    //           </div>
    //         </li>
    //       ))}
    //     </ul>
    //   </div>

    //   <div className="flex items-center space-x-2">
    //     <input
    //       type="text"
    //       value={message}
    //       onChange={(e) => setMessage(e.target.value)}
    //       placeholder="Type your message..."
    //       className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
    //     />
    //     <button
    //       onClick={handleSend}
    //       className="bg-black text-white px-4 py-2 rounded-lg hover:bg-black transition-colors"
    //     >
    //       Send
    //     </button>
    //   </div>
    // </div>
    <div className="max-w-full mx-auto bg-white rounded-2xl shadow-lg p-3">
      <h3 className="text-2xl font-semibold text-gray-800 mb-6">Chat</h3>

      {error && (
        <p className="text-red-500 mb-4 px-4 py-2 bg-red-50 rounded-xl">
          {error}
        </p>
      )}

      <div className="h-80 overflow-y-auto rounded-xl p-3 mb-6 bg-gray-50 space-y-4">
        <ul>
          {messages.map((msg) => (
            <li
              key={msg.id}
              className={`flex ${
                msg.sender?.isCurrentUser ? "justify-end" : "justify-start"
              }`}
            >
              <div className="max-w-xs">
                <p className="text-sm text-gray-500 mb-1">
                  {msg.sender?.email || "Unknown"}
                </p>
                <div
                  className={`p-3 rounded-2xl ${
                    msg.sender?.isCurrentUser
                      ? "bg-teal-500 text-white"
                      : "bg-white text-gray-800 shadow-sm"
                  }`}
                >
                  {msg.message}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex items-center gap-1">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 px-4 py-3 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
        />
        <button
          onClick={handleSend}
          className="bg-teal-500 text-white px-4 md:px-6 py-2 md:py-3 rounded-full hover:bg-teal-600 transition-colors whitespace-nowrap text-sm md:text-base flex items-center justify-center min-w-[40px]"
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default ChatComponent;
