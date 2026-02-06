import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import { Send, MessageCircle } from "lucide-react";
function ChatComponentCustomer({ requestId, retailerRequestId }) {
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
    // <div className="bg-white rounded-lg ">
    //   <h3 className="text-lg font-semibold text-gray-800 mb-4">Chat</h3>

    //   {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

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
    //       className="bg-black text-white px-6 py-2 rounded-lg hover:bg-black/80 transition-colors"
    //     >
    //       Send
    //     </button>
    //   </div>
    // </div>
    <div className="bg-white rounded-xl border border-gray-100 p-6">
      {/* Chat Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
            <MessageCircle className="w-5 h-5 text-purple-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">Chat</h3>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Messages Container */}
      <div className="h-[400px] overflow-y-auto px-4 py-3 mb-4 bg-gray-50 rounded-lg space-y-4">
        <ul className="space-y-3">
          {messages.map((msg) => (
            <li
              key={msg.id}
              className={`flex ${
                msg.sender?.isCurrentUser ? "justify-end" : "justify-start"
              }`}
            >
              <div className="max-w-[75%]">
                <p className="text-xs text-gray-500 mb-1 px-1">
                  {msg.sender?.email || "Unknown"}
                </p>
                <div
                  className={`p-3 rounded-2xl text-sm break-words ${
                    msg.sender?.isCurrentUser
                      ? "bg-purple-600 text-white"
                      : "bg-white border border-gray-100 text-gray-900"
                  }`}
                >
                  {msg.message}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Message Input */}
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg 
                 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
        <button
          onClick={handleSend}
          className="px-5 py-2.5  bg-purple-600 text-white text-sm font-medium rounded-lg 
                 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 
                 transition-colors flex items-center gap-2"
        >
          <span>Send</span>
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default ChatComponentCustomer;
