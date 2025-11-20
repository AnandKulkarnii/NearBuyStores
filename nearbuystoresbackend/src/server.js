// server.js
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const router = require("./routes/app");
const requestController = require("./controllers/requestController");

require("dotenv").config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3001",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

app.use(cors({
  origin: "http://localhost:3001",
  methods: ["GET", "POST"],
  credentials: true,
}));
app.use(express.json());
app.use('/uploads', express.static('uploads'));
app.use("/api", router);

// Pass the socket.io instance to the request controller
requestController.setSocketInstance(io);

// Handle socket connections for chat
io.on("connection", (socket) => {
  console.log("New client connected");

  // Authenticate the socket connection
  const token = socket.handshake.auth.token;
  // Implement your authentication logic here
  // If authentication fails, you can disconnect the socket

  socket.on("joinRoom", (retailerRequestId) => {
    socket.join(`retailerRequest:${retailerRequestId}`);
    console.log(`Client joined room for retailerRequest: ${retailerRequestId}`);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected");
  });
});

server.listen(process.env.PORT || 3000, () => {
  console.log(`Server is running on port ${process.env.PORT || 3000}`);
});