const prisma = require("../models/prismaClient");
const haversine = require("haversine");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/"); // Make sure this directory exists
  },
  filename: function (req, file, cb) {
    cb(null, "ad-" + Date.now() + path.extname(file.originalname));
  },
});

// Add file filter to ensure only images are uploaded
const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error("Invalid file type. Only JPEG, PNG and GIF are allowed."),
      false
    );
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

exports.createAd = [
  upload.single("image"),
  async (req, res) => {
    const { link, radius, region } = req.body;
    const { id: retailerId, lat, lng } = req.user;

    if (!req.file) {
      return res.status(400).json({ message: "Image is required" });
    }

    const imagePath = `/uploads/${req.file.filename}`;

    try {
      const ad = await prisma.ad.create({
        data: {
          retailerId,
          image: imagePath,
          link,
          region: region || "default",
          lat: lat,
          lng: lng,
          radius: parseFloat(radius),
          status: "active",
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        include: {
          retailer: {
            select: {
              id: true,
              email: true,
              role: true,
              type: true,
              lat: true,
              lng: true,
            },
          },
        },
      });

      res.status(201).json(ad);
    } catch (error) {
      console.error("Error creating ad:", error);
      res.status(500).json({ message: "Error creating ad" });
    }
  },
];

exports.getAdsForLocation = async (req, res) => {
  const { lat, lng } = req.query;

  if (!lat || !lng) {
    return res
      .status(400)
      .json({ message: "Latitude and longitude are required" });
  }

  try {
    const allAds = await prisma.ad.findMany({
      include: {
        retailer: {
          select: {
            id: true,
            email: true,
            role: true,
            type: true,
            lat: true,
            lng: true,
          },
        },
      },
    });

    // console.log(allAds);
    const nearbyAds = allAds.filter((ad) => {
      const distance = haversine(
        { latitude: parseFloat(lat), longitude: parseFloat(lng) },
        { latitude: parseFloat(ad.lat), longitude: parseFloat(ad.lng) },
        { unit: "km" }
      );
      console.log(distance);
      console.log(lat, lng);
      return distance <= ad.radius;
    });
    console.log(nearbyAds);

    res.json(nearbyAds);
  } catch (error) {
    console.error("Error fetching ads:", error);
    res.status(500).json({ message: "Error fetching ads" });
  }
};

exports.updateAdStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const { id: retailerId } = req.user;

  try {
    const ad = await prisma.ad.findUnique({
      where: { id: parseInt(id) },
    });

    if (!ad) {
      return res.status(404).json({ message: "Ad not found" });
    }

    if (ad.retailerId !== retailerId) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this ad" });
    }

    const updatedAd = await prisma.ad.update({
      where: { id: parseInt(id) },
      data: {
        status,
        updatedAt: new Date(),
      },
      include: {
        retailer: {
          select: {
            id: true,
            email: true,
            role: true,
            type: true,
            lat: true,
            lng: true,
          },
        },
      },
    });

    res.json(updatedAd);
  } catch (error) {
    console.error("Error updating ad status:", error);
    res.status(500).json({ message: "Error updating ad status" });
  }
};

exports.deleteAd = async (req, res) => {
  const { id } = req.params;
  const { id: retailerId } = req.user;

  try {
    const ad = await prisma.ad.findUnique({
      where: { id: parseInt(id) },
    });

    if (!ad) {
      return res.status(404).json({ message: "Ad not found" });
    }

    if (ad.retailerId !== retailerId) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this ad" });
    }

    await prisma.ad.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: "Ad deleted successfully" });
  } catch (error) {
    console.error("Error deleting ad:", error);
    res.status(500).json({ message: "Error deleting ad" });
  }
};

exports.getMyAds = async (req, res) => {
  const { id: retailerId } = req.user;

  try {
    const ads = await prisma.ad.findMany({
      where: { retailerId },
      include: {
        retailer: {
          select: {
            id: true,
            email: true,
            type: true,
          },
        },
      },
    });

    res.json(ads);
  } catch (error) {
    console.error("Error fetching ads:", error);
    res.status(500).json({ message: "Error fetching ads" });
  }
};

exports.deleteAd = async (req, res) => {
  const { id } = req.params;
  const { id: retailerId } = req.user;

  try {
    const ad = await prisma.ad.findUnique({
      where: { id: parseInt(id) },
    });

    if (!ad) {
      return res.status(404).json({ message: "Ad not found" });
    }

    if (ad.retailerId !== retailerId) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this ad" });
    }

    // Delete the image file
    try {
      // Remove the leading slash from the image path
      const imagePath = path.join(__dirname, "..", ad.image.replace(/^\//, ""));
      await fs.unlink(imagePath);
    } catch (error) {
      console.error("Error deleting image file:", error);
      // Continue with ad deletion even if image deletion fails
    }

    // Delete the ad from database
    await prisma.ad.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: "Ad deleted successfully" });
  } catch (error) {
    console.error("Error deleting ad:", error);
    res.status(500).json({ message: "Error deleting ad" });
  }
};

exports.updateAd = [
  upload.single("image"),
  async (req, res) => {
    const { id } = req.params;
    const { link, radius, region } = req.body;
    const { id: retailerId } = req.user;

    try {
      // First check if ad exists and belongs to the retailer
      const existingAd = await prisma.ad.findUnique({
        where: { id: parseInt(id) },
      });

      if (!existingAd) {
        return res.status(404).json({ message: "Ad not found" });
      }

      if (existingAd.retailerId !== retailerId) {
        return res
          .status(403)
          .json({ message: "Not authorized to update this ad" });
      }

      // Prepare update data
      const updateData = {
        link: link || existingAd.link,
        region: region || existingAd.region,
        radius: radius ? parseFloat(radius) : existingAd.radius,
        updatedAt: new Date(),
      };

      // If there's a new image
      if (req.file) {
        // Delete old image
        try {
          const oldImagePath = path.join(
            __dirname,
            "..",
            existingAd.image.replace(/^\//, "")
          );
          await fs.unlink(oldImagePath);
        } catch (error) {
          console.error("Error deleting old image:", error);
          // Continue with update even if image deletion fails
        }

        // Add new image path to update data
        updateData.image = `/uploads/${req.file.filename}`;
      }

      // Update the ad
      const updatedAd = await prisma.ad.update({
        where: { id: parseInt(id) },
        data: updateData,
        include: {
          retailer: {
            select: {
              id: true,
              email: true,
              role: true,
              type: true,
              lat: true,
              lng: true,
            },
          },
        },
      });

      res.json(updatedAd);
    } catch (error) {
      console.error("Error updating ad:", error);
      res.status(500).json({ message: "Error updating ad" });
    }
  },
];
