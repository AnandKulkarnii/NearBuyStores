// src/routes/retailerProductUploadRoutes.js

const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const prisma = require("../models/prismaClient");
const authMiddleware = require("../middleware/authMiddleware");
const fs = require("fs");

// Create uploads directory if it doesn't exist
const uploadDir = "uploads/products";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"));
    }
  },
});

// Create a new product
router.post(
  "/",
  authMiddleware(["retailer"]),
  upload.single("image"),
  async (req, res) => {
    try {
      const { name, description, category } = req.body;
      console.log("Request body:", req.body);

      if (!req.file) {
        return res.status(400).json({ message: "Product image is required" });
      }

      if (!category) {
        return res.status(400).json({ message: "Category is required" });
      }

      const product = await prisma.uploadProduct.create({
        data: {
          name,
          description,
          category,
          image: `/uploads/products/${req.file.filename}`,
          retailerId: req.user.id,
          isDeleted: false,
        },
      });

      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      if (req.file) {
        fs.unlink(req.file.path, (unlinkError) => {
          if (unlinkError) console.error("Error deleting file:", unlinkError);
        });
      }
      res
        .status(500)
        .json({ message: "Failed to create product", error: error.message });
    }
  }
);

// Get retailer's products
router.get("/retailer", authMiddleware(["retailer"]), async (req, res) => {
  try {
    const products = await prisma.uploadProduct.findMany({
      where: {
        retailerId: req.user.id,
        isDeleted: false,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    res.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Failed to fetch products" });
  }
});

// Get a specific product
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const product = await prisma.uploadProduct.findFirst({
      where: {
        id: parseInt(id),
        isDeleted: false,
      },
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({ message: "Failed to fetch product" });
  }
});

// Update a product
// router.put(
//   "/:id",
//   authMiddleware(["retailer"]),
//   upload.single("image"),
//   async (req, res) => {
//     try {
//       const { id } = req.params;
//       const { name, description, category } = req.body;

//       const existingProduct = await prisma.uploadProduct.findFirst({
//         where: {
//           id: parseInt(id),
//           retailerId: req.user.id,
//           isDeleted: false,
//         },
//       });

//       if (!existingProduct) {
//         return res.status(404).json({ message: "Product not found" });
//       }

//       const updateData = {
//         name,
//         description,
//         category,
//         ...(req.file && { image: `/uploads/products/${req.file.filename}` }),
//       };

//       const product = await prisma.uploadProduct.update({
//         where: { id: parseInt(id) },
//         data: updateData,
//       });

//       res.json(product);
//     } catch (error) {
//       console.error("Error updating product:", error);
//       if (req.file) {
//         fs.unlink(req.file.path, (unlinkError) => {
//           if (unlinkError) console.error("Error deleting file:", unlinkError);
//         });
//       }
//       res.status(500).json({ message: "Failed to update product" });
//     }
//   }
// );

router.put(
  "/:id",
  authMiddleware(["retailer"]),
  upload.single("image"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const { name, description, category } = req.body;
      const retailerId = req.user.id;

      // Check if product exists and belongs to the retailer
      const existingProduct = await prisma.uploadProduct.findFirst({
        where: {
          id: parseInt(id),
          retailerId,
          isDeleted: false,
        },
      });

      if (!existingProduct) {
        return res.status(404).json({ message: "Product not found" });
      }

      const updateData = {
        name,
        description,
        category,
        ...(req.file && { image: `/uploads/products/${req.file.filename}` }),
      };

      const product = await prisma.uploadProduct.update({
        where: { id: parseInt(id) },
        data: updateData,
      });

      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      if (req.file) {
        fs.unlink(req.file.path, (unlinkError) => {
          if (unlinkError) console.error("Error deleting file:", unlinkError);
        });
      }
      res.status(500).json({ message: "Failed to update product" });
    }
  }
);

// Delete a product (soft delete)
router.delete("/:id", authMiddleware(["retailer"]), async (req, res) => {
  try {
    const { id } = req.params;
    const existingProduct = await prisma.uploadProduct.findFirst({
      where: {
        id: parseInt(id),
        retailerId: req.user.id,
        isDeleted: false,
      },
    });

    if (!existingProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    await prisma.uploadProduct.update({
      where: { id: parseInt(id) },
      data: { isDeleted: true },
    });

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ message: "Failed to delete product" });
  }
});

// Add this new route to get products by retailer email
// router.get("/byRetailer/:email", async (req, res) => {
//   try {
//     const { email } = req.params;

//     // First find the retailer by email
//     const retailer = await prisma.user.findFirst({
//       where: {
//         email: email,
//         role: "retailer", // Ensure we're only looking at retailer accounts
//       },
//     });

//     if (!retailer) {
//       return res.status(404).json({ message: "Retailer not found" });
//     }

//     // Then get all products for this retailer
//     const products = await prisma.uploadProduct.findMany({
//       where: {
//         retailerId: retailer.id,
//         isDeleted: false,
//       },
//       include: {
//         retailer: {
//           select: {
//             email: true,
//             address: true,
//             name: true,
//           },
//         },
//       },
//       orderBy: {
//         createdAt: "desc",
//       },
//     });

//     res.json(products);
//   } catch (error) {
//     console.error("Error fetching retailer products:", error);
//     res.status(500).json({
//       message: "Failed to fetch retailer products",
//       error: error.message,
//     });
//   }
// });

// Add this new route to get products by retailer ID
router.get("/byRetailerId/:retailerId", async (req, res) => {
  try {
    const retailerId = parseInt(req.params.retailerId);

    if (isNaN(retailerId)) {
      return res.status(400).json({ message: "Invalid retailer ID format" });
    }

    // First verify the retailer exists
    const retailer = await prisma.user.findFirst({
      where: {
        id: retailerId,
        role: "retailer", // Ensure we're only looking at retailer accounts
      },
    });

    if (!retailer) {
      return res.status(404).json({ message: "Retailer not found" });
    }

    // Get all products for this retailer
    const products = await prisma.uploadProduct.findMany({
      where: {
        retailerId: retailerId,
        isDeleted: false,
      },
      include: {
        retailer: {
          select: {
            email: true,
            address: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(products);
  } catch (error) {
    console.error("Error fetching retailer products:", error);
    res.status(500).json({
      message: "Failed to fetch retailer products",
      error: error.message,
    });
  }
});

module.exports = router;
