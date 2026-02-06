const prisma = require("../models/prismaClient");

exports.getProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Error fetching products" });
  }
};

exports.getProductsByRetailerId = async (req, res) => {
  try {
    const { retailerId } = req.params;

    // Convert retailerId to number and validate
    const retailerIdNum = parseInt(retailerId);
    if (isNaN(retailerIdNum)) {
      return res.status(400).json({ message: "Invalid retailer ID format" });
    }

    // Get all products for the retailer
    const products = await prisma.uploadProduct.findMany({
      where: {
        retailerId: retailerIdNum,
        isDeleted: false,
      },
      include: {
        retailer: {
          select: {
            email: true,
            phoneNumber: true,
            address: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(products);
    console.log(products);
  } catch (error) {
    console.error("Error fetching retailer products:", error);
    res.status(500).json({
      message: "Failed to fetch retailer products",
      error: error.message,
    });
  }
};
