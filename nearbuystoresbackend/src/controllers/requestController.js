const prisma = require("../models/prismaClient");
const haversine = require("haversine");
const multer = require("multer");
const path = require("path");

let io;

exports.setSocketInstance = (socketInstance) => {
  io = socketInstance;
};

function calculateDistance(coords1, coords2) {
  return haversine(coords1, coords2, { unit: "km" });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/"); // Make sure this directory exists
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

exports.createRequest = [
  upload.single("image"),
  async (req, res) => {
    const { productName, status, type } = req.body;
    const { id: customerId, lat, lng } = req.user;
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

    try {
      const product = await prisma.product.create({
        data: {
          name: productName,
          category: type,
          image: imagePath,
        },
      });

      const newRequest = await prisma.request.create({
        data: {
          productId: product.id,
          customerId,
          status: status || "pending",
          type,
          lat,
          lng,
        },
      });

      const request = await prisma.request.findUnique({
        where: { id: newRequest.id },
        include: { product: true },
      });

      const retailers = await prisma.user.findMany({
        where: { role: "RETAILER", type: newRequest.type },
      });

      const customerCoords = { latitude: lat, longitude: lng };

      for (const retailer of retailers) {
        const retailerCoords = {
          latitude: retailer.lat,
          longitude: retailer.lng,
        };
        const distance = calculateDistance(customerCoords, retailerCoords);

        if (distance <= 25) {
          await prisma.retailerRequest.create({
            data: {
              requestId: newRequest.id,
              retailerId: retailer.id,
              status: "pending",
            },
          });
        }
      }

      io.emit("requestCreated", request);
      res.status(201).json(request);
    } catch (error) {
      console.error("Error creating request:", error);
      res.status(500).json({ message: "Error creating request" });
    }
  }
];

exports.getRequestsForCustomer = async (req, res) => {
  const { id: customerId } = req.user;

  try {
    const requests = await prisma.request.findMany({
      where: { customerId },
      include: { product: true, retailerRequests: true },
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Error fetching requests" });
  }
};

exports.getRequestsForRetailer = async (req, res) => {
  const { id: retailerId } = req.user;

  try {
    const retailerRequests = await prisma.retailerRequest.findMany({
      where: { retailerId },
      include: {
        request: {
          include: {
            product: true,
            customer: true,
          },
        },
      },
    });

    res.json(retailerRequests);
  } catch (error) {
    res.status(500).json({ message: "Error fetching requests" });
  }
};

exports.acceptRequest = async (req, res) => {
  const { id: retailerRequestId } = req.params;
  const { id: retailerId } = req.user;

  try {
    const existingRetailerRequest = await prisma.retailerRequest.findUnique({
      where: { id: parseInt(retailerRequestId) },
      include: {
        request: {
          include: {
            product: true,
            customer: true,
          },
        },
      },
    });

    if (!existingRetailerRequest) {
      return res.status(404).json({ message: "RetailerRequest not found" });
    }

    if (existingRetailerRequest.retailerId !== retailerId) {
      return res
        .status(403)
        .json({ message: "Not authorized to accept this request" });
    }

    if (existingRetailerRequest.status !== "pending") {
      return res
        .status(400)
        .json({ message: "This request has already been processed" });
    }

    const retailerRequest = await prisma.retailerRequest.update({
      where: { id: parseInt(retailerRequestId) },
      data: { status: "accepted" },
      include: {
        request: {
          include: {
            product: true,
            customer: true,
          },
        },
      },
    });

    const acceptedRequests = await prisma.retailerRequest.count({
      where: {
        requestId: retailerRequest.requestId,
        status: "accepted",
      },
    });

    if (acceptedRequests === 1) {
      await prisma.request.update({
        where: { id: retailerRequest.requestId },
        data: { status: "accepted" },
      });
    }

    const updatedRequest = await prisma.request.findUnique({
      where: { id: retailerRequest.requestId },
      include: { product: true, customer: true, retailerRequests: true },
    });

    io.emit("requestUpdated", updatedRequest);
    res
      .status(200)
      .json({ message: "Request accepted", updatedRequest: retailerRequest });
  } catch (error) {
    console.error("Error accepting request:", error);
    res.status(500).json({ message: "Error accepting request" });
  }
};

exports.rejectRequest = async (req, res) => {
  const { id: retailerRequestId } = req.params;
  const { id: retailerId } = req.user;

  try {
    const retailerRequest = await prisma.retailerRequest.update({
      where: {
        id: parseInt(retailerRequestId),
        retailerId: retailerId,
        status: "pending",
      },
      data: { status: "rejected" },
      include: { request: true },
    });

    if (!retailerRequest) {
      return res
        .status(404)
        .json({ message: "RetailerRequest not found or already processed" });
    }

    const updatedRequest = await prisma.request.findUnique({
      where: { id: retailerRequest.requestId },
      include: { product: true, customer: true, retailerRequests: true },
    });

    io.emit("requestUpdated", updatedRequest);
    res
      .status(200)
      .json({ message: "Request rejected", updatedRequest: retailerRequest });
  } catch (error) {
    console.error("Error rejecting request:", error);
    res.status(500).json({ message: "Error rejecting request" });
  }
};

exports.createMessage = async (req, res) => {
  const { requestId, retailerRequestId, message } = req.body;
  const { id: senderId, role } = req.user;

  try {
    const request = await prisma.request.findUnique({
      where: { id: parseInt(requestId) },
      include: { retailerRequests: true },
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    let targetRetailerRequest = null;

    if (role === "CUSTOMER") {
      targetRetailerRequest = request.retailerRequests.find(
        (rr) => rr.id === parseInt(retailerRequestId)
      );
      if (!targetRetailerRequest) {
        return res.status(403).json({ message: "Retailer request not found" });
      }
    } else if (role === "RETAILER") {
      const retailerRequest = request.retailerRequests.find(
        (rr) => rr.retailerId === senderId
      );
      if (
        !retailerRequest ||
        retailerRequest.id !== parseInt(retailerRequestId)
      ) {
        return res
          .status(403)
          .json({ message: "Not authorized to send message for this request" });
      }
      targetRetailerRequest = retailerRequest;
    }

    const chatMessage = await prisma.chatMessage.create({
      data: {
        requestId,
        retailerRequestId: targetRetailerRequest.id,
        senderId,
        message,
      },
      include: { sender: true },
    });

    io.to(`retailerRequest:${targetRetailerRequest.id}`).emit(
      "newMessage",
      chatMessage
    );

    res.status(201).json(chatMessage);
  } catch (error) {
    console.error("Error creating message:", error);
    res.status(500).json({ message: "Error creating message" });
  }
};

exports.getMessagesForRequest = async (req, res) => {
  const { requestId, retailerRequestId } = req.params;
  const { id: userId, role } = req.user;

  try {
    let whereClause = {
      requestId: parseInt(requestId),
      retailerRequestId: parseInt(retailerRequestId),
    };

    if (role === "RETAILER") {
      const retailerRequest = await prisma.retailerRequest.findFirst({
        where: {
          id: parseInt(retailerRequestId),
          retailerId: userId,
        },
      });

      if (!retailerRequest) {
        return res.status(403).json({
          message: "Not authorized to view messages for this request",
        });
      }
    }

    const messages = await prisma.chatMessage.findMany({
      where: whereClause,
      include: { sender: true },
      orderBy: { createdAt: "asc" },
    });

    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Error fetching messages" });
  }
};