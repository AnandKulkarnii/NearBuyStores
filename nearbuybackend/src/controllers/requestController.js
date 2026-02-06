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
  },
});

const upload = multer({ storage: storage });

exports.createRequest = [
  upload.single("image"),
  async (req, res) => {
    const { productName, status, type, expectedPrice } = req.body;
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
          expectedPrice: expectedPrice ? parseInt(expectedPrice) : 0,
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
  },
];

// exports.getRequestsForCustomer = async (req, res) => {
//   const { id: customerId } = req.user;

//   try {
//     const requests = await prisma.request.findMany({
//       where: { customerId: parseInt(customerId) },
//       include: { product: true, retailerRequests: true },
//     });
//     res.json(requests);
//   } catch (error) {
//     res.status(500).json({ message: error });
//   }
// };
// exports.getRequestsForCustomer = async (req, res) => {
//   const { id: customerId } = req.user;

//   try {
//     const requests = await prisma.request.findMany({
//       where: {
//         customerId: parseInt(customerId),
//       },
//       include: {
//         product: true,
//         retailerRequests: {
//           include: {
//             retailer: {
//               select: {
//                 id: true,
//                 email: true,
//                 type: true,
//                 address: true,
//                 lat: true,
//                 lng: true,
//               },
//             },
//           },
//         },
//       },
//       orderBy: {
//         createdAt: "desc",
//       },
//     });

//     res.json(requests);
//   } catch (error) {
//     console.error("Error fetching customer requests:", error);
//     res.status(500).json({ message: "Error fetching requests" });
//   }
// };
exports.getRequestsForCustomer = async (req, res) => {
  const { id: customerId } = req.user;
  console.log("customerId", customerId);

  try {
    const requests = await prisma.request.findMany({
      where: {
        customerId: parseInt(customerId),
        isDeleted: false, // Add this condition to filter out deleted requests
        // retailerRequests: {
        //   some: {
        //     isDeleted: false, // Add this to filter requests where retailer requests aren't deleted
        //   },
        // },
      },
      include: {
        product: true,
        retailerRequests: {
          where: {
            isDeleted: false, // Add this to only include non-deleted retailer requests
          },
          include: {
            retailer: {
              select: {
                id: true,
                email: true,
                type: true,
                address: true,
                lat: true,
                lng: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    console.log("request", requests);
    res.json(requests);
  } catch (error) {
    console.error("Error fetching customer requests:", error);
    res.status(500).json({ message: "Error fetching requests" });
  }
};
// exports.getRequestsForRetailer = async (req, res) => {
//   const { id: retailerId } = req.user;

//   try {
//     const retailerRequests = await prisma.retailerRequest.findMany({
//       where: { retailerId },
//       include: {
//         request: {
//           include: {
//             product: true,
//             customer: true,
//           },
//         },
//       },
//     });

//     res.json(retailerRequests);
//   } catch (error) {
//     res.status(500).json(error);
//   }
// };

exports.getRequestsForRetailer = async (req, res) => {
  const { id: retailerId } = req.user;

  try {
    const retailerRequests = await prisma.retailerRequest.findMany({
      where: {
        retailerId,
        isDeleted: false,
        request: {
          isDeleted: false,
        },
      },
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
    console.error("Error fetching retailer requests:", error);
    res.status(500).json({ message: "Error fetching requests" });
  }
};
exports.acceptRequest = async (req, res) => {
  const { id: requestId } = req.params;
  const { id: retailerId } = req.user;

  try {
    const result = await prisma.$transaction(async (prisma) => {
      // First, check the retailerRequest exists and belongs to this retailer
      const retailerRequest = await prisma.retailerRequest.findFirst({
        where: {
          requestId: parseInt(requestId),
          retailerId: retailerId,
        },
        include: {
          request: {
            include: {
              product: true,
              customer: true,
            },
          },
        },
      });

      if (!retailerRequest) {
        throw new Error("RetailerRequest not found");
      }

      if (retailerRequest.status !== "pending") {
        throw new Error("This request has already been processed");
      }

      // Update this retailer's request to accepted
      const updatedRetailerRequest = await prisma.retailerRequest.update({
        where: {
          id: retailerRequest.id,
        },
        data: {
          status: "accepted",
          acceptedAt: new Date(),
        },
        include: {
          request: {
            include: {
              product: true,
              customer: true,
            },
          },
        },
      });

      // Get the count of accepted retailer requests for this main request
      const acceptedCount = await prisma.retailerRequest.count({
        where: {
          requestId: parseInt(requestId),
          status: "accepted",
        },
      });

      // Update the main request status if this is the first acceptance
      if (acceptedCount === 1) {
        await prisma.request.update({
          where: { id: parseInt(requestId) },
          data: {
            status: "accepted",
            firstAcceptedAt: new Date(),
          },
        });
      }

      return updatedRetailerRequest;
    });

    // Fetch the final state with all related data
    const updatedRequest = await prisma.request.findUnique({
      where: { id: parseInt(requestId) },
      include: {
        product: true,
        customer: true,
        retailerRequests: {
          include: {
            retailer: {
              select: {
                id: true,
                email: true,
              },
            },
          },
        },
      },
    });

    // Emit socket event with the updated data
    io.emit("requestUpdated", updatedRequest);

    res.status(200).json({
      message: "Request accepted successfully",
      updatedRequest: result,
    });
  } catch (error) {
    console.error("Error accepting request:", error);

    if (error.message === "RetailerRequest not found") {
      return res
        .status(404)
        .json({ message: "No pending request found for this retailer" });
    }
    if (error.message === "This request has already been processed") {
      return res.status(409).json({ message: error.message });
    }

    res.status(500).json({ message: "Error accepting request" });
  }
};

exports.rejectRequest = async (req, res) => {
  const { id: requestId } = req.params;
  const { id: retailerId } = req.user;

  try {
    const result = await prisma.$transaction(async (prisma) => {
      // Find this retailer's request
      const retailerRequest = await prisma.retailerRequest.findFirst({
        where: {
          requestId: parseInt(requestId),
          retailerId: retailerId,
        },
        include: {
          request: true,
        },
      });

      if (!retailerRequest) {
        throw new Error("RetailerRequest not found");
      }

      if (retailerRequest.status !== "pending") {
        throw new Error("This request has already been processed");
      }

      // Update to rejected status
      const updatedRetailerRequest = await prisma.retailerRequest.update({
        where: {
          id: retailerRequest.id,
        },
        data: {
          status: "rejected",
          rejectedAt: new Date(),
        },
        include: {
          request: true,
        },
      });

      // Check if all retailers have rejected
      const pendingCount = await prisma.retailerRequest.count({
        where: {
          requestId: parseInt(requestId),
          status: "pending",
        },
      });

      const acceptedCount = await prisma.retailerRequest.count({
        where: {
          requestId: parseInt(requestId),
          status: "accepted",
        },
      });

      // If no pending or accepted requests remain, mark the main request as expired
      if (pendingCount === 0 && acceptedCount === 0) {
        await prisma.request.update({
          where: { id: parseInt(requestId) },
          data: {
            status: "expired",
          },
        });
      }

      return updatedRetailerRequest;
    });

    // Fetch final state
    const updatedRequest = await prisma.request.findUnique({
      where: { id: parseInt(requestId) },
      include: {
        product: true,
        customer: true,
        retailerRequests: {
          include: {
            retailer: {
              select: {
                id: true,
                email: true,
              },
            },
          },
        },
      },
    });

    io.emit("requestUpdated", updatedRequest);

    res.status(200).json({
      message: "Request rejected successfully",
      updatedRequest: result,
    });
  } catch (error) {
    console.error("Error rejecting request:", error);

    if (error.message === "RetailerRequest not found") {
      return res
        .status(404)
        .json({ message: "No pending request found for this retailer" });
    }
    if (error.message === "This request has already been processed") {
      return res.status(409).json({ message: error.message });
    }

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
exports.deleteRequest = async (req, res) => {
  const { id: requestId } = req.params;
  const { id: customerId } = req.user;

  try {
    const result = await prisma.$transaction(async (prisma) => {
      // First verify the request exists and belongs to this customer
      const request = await prisma.request.findFirst({
        where: {
          id: parseInt(requestId),
          customerId: customerId,
          isDeleted: false,
        },
      });

      if (!request) {
        throw new Error("Request not found or already deleted");
      }

      // Update the main request to set isDeleted to true
      const updatedRequest = await prisma.request.update({
        where: {
          id: parseInt(requestId),
        },
        data: {
          isDeleted: true,
        },
      });

      // Update all associated retailer requests to set isDeleted to true
      await prisma.retailerRequest.updateMany({
        where: {
          requestId: parseInt(requestId),
        },
        data: {
          isDeleted: true,
        },
      });

      return updatedRequest;
    });

    // Fetch the final state with all related data
    const deletedRequest = await prisma.request.findUnique({
      where: { id: parseInt(requestId) },
      include: {
        product: true,
        retailerRequests: true,
      },
    });

    // Emit socket event to notify about the deleted request
    io.emit("requestDeleted", deletedRequest);

    res.status(200).json({
      message: "Request deleted successfully",
      deletedRequest: result,
    });
  } catch (error) {
    console.error("Error deleting request:", error);

    if (error.message === "Request not found or already deleted") {
      return res.status(404).json({ message: error.message });
    }

    res.status(500).json({ message: "Error deleting request" });
  }
};

exports.deleteRetailerRequest = async (req, res) => {
  const { id: requestId } = req.params;
  const { id: retailerId } = req.user;

  try {
    const result = await prisma.$transaction(async (prisma) => {
      // First verify the retailer request exists and belongs to this retailer
      const retailerRequest = await prisma.retailerRequest.findFirst({
        where: {
          requestId: parseInt(requestId),
          retailerId: retailerId,
          isDeleted: false,
        },
      });

      if (!retailerRequest) {
        throw new Error("Retailer request not found or already deleted");
      }

      // Update the retailer request to set isDeleted to true
      const updatedRetailerRequest = await prisma.retailerRequest.update({
        where: {
          id: retailerRequest.id,
        },
        data: {
          isDeleted: true,
        },
        include: {
          request: {
            include: {
              product: true,
              customer: true,
            },
          },
        },
      });

      // Check if all retailer requests are deleted or rejected
      const activeRetailerRequests = await prisma.retailerRequest.count({
        where: {
          requestId: parseInt(requestId),
          isDeleted: false,
          status: {
            not: "rejected",
          },
        },
      });

      // If no active retailer requests remain, mark the main request as expired
      if (activeRetailerRequests === 0) {
        await prisma.request.update({
          where: { id: parseInt(requestId) },
          data: {
            status: "expired",
          },
        });
      }

      return updatedRetailerRequest;
    });

    // Fetch final state
    const updatedRequest = await prisma.request.findUnique({
      where: { id: parseInt(requestId) },
      include: {
        product: true,
        customer: true,
        retailerRequests: {
          include: {
            retailer: {
              select: {
                id: true,
                email: true,
              },
            },
          },
        },
      },
    });

    // Emit socket event with the updated data
    io.emit("requestUpdated", updatedRequest);

    res.status(200).json({
      message: "Retailer request deleted successfully",
      updatedRequest: result,
    });
  } catch (error) {
    console.error("Error deleting retailer request:", error);

    if (error.message === "Retailer request not found or already deleted") {
      return res.status(404).json({ message: error.message });
    }

    res.status(500).json({ message: "Error deleting retailer request" });
  }
};

exports.updateRequest = async (req, res) => {
  const { id: requestId } = req.params;
  const { id: customerId } = req.user;
  const { productName, status, type, expectedPrice } = req.body;

  try {
    const result = await prisma.$transaction(async (prisma) => {
      // First verify the request exists and belongs to this customer
      const existingRequest = await prisma.request.findFirst({
        where: {
          id: parseInt(requestId),
          customerId: customerId,
          isDeleted: false,
        },
        include: {
          product: true,
        },
      });

      if (!existingRequest) {
        throw new Error("Request not found or unauthorized");
      }

      // Update the associated product if productName is provided
      if (productName) {
        await prisma.product.update({
          where: {
            id: existingRequest.product.id,
          },
          data: {
            name: productName,
          },
        });
      }

      // Update the request
      const updatedRequest = await prisma.request.update({
        where: {
          id: parseInt(requestId),
        },
        data: {
          status: status || existingRequest.status,
          type: type || existingRequest.type,
          expectedPrice: expectedPrice
            ? parseInt(expectedPrice)
            : existingRequest.expectedPrice,
        },
        include: {
          product: true,
          retailerRequests: {
            include: {
              retailer: {
                select: {
                  id: true,
                  email: true,
                  type: true,
                  address: true,
                  lat: true,
                  lng: true,
                },
              },
            },
          },
        },
      });

      return updatedRequest;
    });

    // Emit socket event with the updated data
    io.emit("requestUpdated", result);

    res.status(200).json({
      message: "Request updated successfully",
      updatedRequest: result,
    });
  } catch (error) {
    console.error("Error updating request:", error);

    if (error.message === "Request not found or unauthorized") {
      return res.status(404).json({ message: error.message });
    }

    res.status(500).json({ message: "Error updating request" });
  }
};
