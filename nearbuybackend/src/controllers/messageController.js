// controllers/messageController.js
const prisma = require("../models/prismaClient");
// Create a new inquiry
exports.createInquiry = async (req, res) => {
  try {
    const { receiverId, productId, message } = req.body;
    const senderId = req.user.id; // Get sender ID from authenticated user

    // Validate input
    if (!receiverId || !productId || !message) {
      return res.status(400).json({
        message:
          "Missing required fields: receiverId, productId, and message are required",
      });
    }

    // Convert IDs to numbers
    const receiverIdNum = parseInt(receiverId);
    const productIdNum = parseInt(productId);

    // Verify receiver exists
    const receiver = await prisma.user.findUnique({
      where: { id: receiverIdNum },
    });

    if (!receiver) {
      return res.status(404).json({ message: "Receiver not found" });
    }

    // Verify product exists and belongs to receiver
    const product = await prisma.uploadProduct.findFirst({
      where: {
        id: productIdNum,
        retailerId: receiverIdNum,
        isDeleted: false,
      },
    });

    if (!product) {
      return res
        .status(404)
        .json({ message: "Product not found or not available" });
    }

    // Create the inquiry
    const inquiry = await prisma.inquiryMessage.create({
      data: {
        senderId,
        receiverId: receiverIdNum,
        productId: productIdNum,
        message,
        isDeleted: false,
      },
      include: {
        sender: {
          select: {
            email: true,
            phoneNumber: true,
          },
        },
        product: {
          select: {
            name: true,
            category: true,
            image: true,
          },
        },
      },
    });

    res.status(201).json(inquiry);
  } catch (error) {
    console.error("Error creating inquiry:", error);
    res.status(500).json({
      message: "Failed to create inquiry",
      error: error.message,
    });
  }
};

exports.getRetailerInquiries = async (req, res) => {
  try {
    const retailerId = req.user.id;

    const inquiries = await prisma.inquiryMessage.findMany({
      where: {
        receiverId: retailerId,
        isDeleted: false,
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            phoneNumber: true,
          },
        },
        product: {
          select: {
            id: true,
            name: true,
            category: true,
            image: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(inquiries);
  } catch (error) {
    console.error("Error fetching retailer inquiries:", error);
    res.status(500).json({
      message: "Failed to fetch inquiries",
      error: error.message,
    });
  }
};

// Delete an inquiry
exports.deleteInquiry = async (req, res) => {
  try {
    const { inquiryId } = req.params;
    const retailerId = req.user.id;

    // Check if inquiry exists and belongs to this retailer
    const inquiry = await prisma.inquiryMessage.findFirst({
      where: {
        id: parseInt(inquiryId),
        receiverId: retailerId,
      },
    });

    if (!inquiry) {
      return res.status(404).json({ message: "Inquiry not found" });
    }

    // Soft delete the inquiry
    await prisma.inquiryMessage.update({
      where: {
        id: parseInt(inquiryId),
      },
      data: {
        isDeleted: true,
      },
    });

    res.json({ message: "Inquiry deleted successfully" });
  } catch (error) {
    console.error("Error deleting inquiry:", error);
    res.status(500).json({
      message: "Failed to delete inquiry",
      error: error.message,
    });
  }
};
