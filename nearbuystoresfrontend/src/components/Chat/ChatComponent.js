import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';

function ChatComponent({ requestId, retailerRequestId }) {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(null);
  const [socket, setSocket] = useState(null);

  // Fetch existing chat messages for the specific retailer request
  const fetchMessages = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:3000/api/chats/${requestId}/${retailerRequestId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(response.data);
    } catch (err) {
      setError('Failed to fetch messages');
    }
  }, [requestId, retailerRequestId]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // Initialize socket connection
  useEffect(() => {
    const token = localStorage.getItem('token');
    const newSocket = io('http://localhost:3000', {
      auth: { token },
    });

    setSocket(newSocket);

    // Join the chat room for this specific retailer request
    newSocket.emit('joinRoom', retailerRequestId);

    // Listen for incoming messages
    newSocket.on('newMessage', (newMessage) => {
      setMessages((prevMessages) => [...prevMessages, newMessage]);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [requestId, retailerRequestId]);

  // Send a new message
  const handleSend = async () => {
    if (message.trim() === '') return;

    try {
      const token = localStorage.getItem('token');
      // Send the message to the backend API
      await axios.post('http://localhost:3000/api/chats', { requestId, retailerRequestId, message }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Clear the input field
      setMessage('');
    } catch (err) {
      setError('Failed to send message');
    }
  };

  return (
    <div>
      <h3>Chat</h3>
      {error && <p>{error}</p>}
      <ul>
        {messages.map(msg => (
          <li key={msg.id}>
            <strong>{msg.sender?.email || 'Unknown'}:</strong> {msg.message}
          </li>
        ))}
      </ul>
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type your message..."
      />
      <button onClick={handleSend}>Send</button>
    </div>
  );
}

export default ChatComponent;