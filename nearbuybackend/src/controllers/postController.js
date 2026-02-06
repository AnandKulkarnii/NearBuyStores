// backend/src/controllers/postController.js
const prisma = require("../models/prismaClient");
const multer = require("multer");
const path = require("path");
const haversine = require("haversine");

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

function calculateDistance(coords1, coords2) {
  return haversine(coords1, coords2, { unit: "km" });
}

exports.createPost = [
  upload.single("image"),
  async (req, res) => {
    const { description, rating, retailerId } = req.body;
    const { id: customerId, lat, lng } = req.user;
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

    try {
      const post = await prisma.post.create({
        data: {
          description,
          rating: parseInt(rating),
          image: imagePath,
          customerId,
          retailerId: parseInt(retailerId),
          lat,
          lng,
        },
        include: {
          customer: true,
          retailer: true,
        },
      });

      res.status(201).json(post);
    } catch (error) {
      console.error("Error creating post:", error);
      res.status(500).json({ message: "Error creating post" });
    }
  },
];

exports.getNearbyPosts = async (req, res) => {
  const { lat, lng } = req.user;
  const radius = 25; // 25km radius

  try {
    const allPosts = await prisma.post.findMany({
      include: {
        customer: true,
        retailer: true,
        likes: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const nearbyPosts = allPosts.filter((post) => {
      const distance = calculateDistance(
        { latitude: parseFloat(lat), longitude: parseFloat(lng) },
        { latitude: parseFloat(post.lat), longitude: parseFloat(post.lng) }
      );
      return distance <= radius;
    });

    res.json(nearbyPosts);
  } catch (error) {
    console.error("Error fetching posts:", error);
    res.status(500).json({ message: "Error fetching posts" });
  }
};

exports.getUserPosts = async (req, res) => {
  const { id: userId } = req.user;

  try {
    const posts = await prisma.post.findMany({
      where: {
        customerId: userId,
      },
      include: {
        customer: true,
        retailer: true,
        likes: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(posts);
  } catch (error) {
    console.error("Error fetching user posts:", error);
    res.status(500).json({ message: "Error fetching user posts" });
  }
};

exports.getRetailerPosts = async (req, res) => {
  const { retailerId } = req.params;

  try {
    const posts = await prisma.post.findMany({
      where: {
        retailerId: parseInt(retailerId),
      },
      include: {
        customer: true,
        retailer: true,
        likes: true,
        coupons: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!posts.length) {
      return res.status(404).json({
        message: "No posts found for this retailer",
      });
    }

    // If user location is provided, calculate distance for each post
    if (req.user?.lat && req.user?.lng) {
      const postsWithDistance = posts.map((post) => ({
        ...post,
        distance: calculateDistance(
          {
            latitude: parseFloat(req.user.lat),
            longitude: parseFloat(req.user.lng),
          },
          { latitude: parseFloat(post.lat), longitude: parseFloat(post.lng) }
        ),
      }));
      return res.json(postsWithDistance);
    }

    res.json(posts);
  } catch (error) {
    console.error("Error fetching retailer posts:", error);
    res.status(500).json({
      message: "Error fetching retailer posts",
    });
  }
};

// Add these statistics functions if you want to include retailer metrics
exports.getRetailerStats = async (req, res) => {
  const { retailerId } = req.params;
  console.log("retailerId", retailerId);

  try {
    const posts = await prisma.post.findMany({
      where: {
        retailerId: parseInt(retailerId),
      },
      select: {
        rating: true,
        createdAt: true,
        isDeleted: true,
      },
    });
    console.log("posts", posts);
    if (!posts.length) {
      return res.status(404).json({
        message: "No posts found for this retailer",
      });
    }

    const stats = {
      totalPosts: posts.filter((post) => post.isDeleted === false).length,
      averageRating:
        posts
          .filter((post) => post.isDeleted === false)
          .reduce((acc, post) => acc + post.rating, 0) /
        posts.filter((post) => post.isDeleted === false).length,
      recentPosts: posts
        .filter((post) => post.isDeleted === false)
        .filter((post) => {
          const thirtyDaysAgo = new Date();
          thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
          return new Date(post.createdAt) >= thirtyDaysAgo;
        }).length,
    };

    res.json(stats);
  } catch (error) {
    console.error("Error fetching retailer stats:", error);
    res.status(500).json({
      message: "Error fetching retailer statistics",
    });
  }
};

exports.getNearbyRetailers = async (req, res) => {
  try {
    const { lat, lng, radius = 10 } = req.query; // Default radius of 10km

    if (!lat || !lng) {
      return res.status(400).json({
        message: "Latitude and longitude are required",
      });
    }

    // Get all retailers with fields from your actual schema
    const retailers = await prisma.user.findMany({
      where: {
        role: "RETAILER",
      },
      select: {
        id: true,
        email: true,
        address: true,
        lat: true,
        lng: true,
        type: true,
        Like: true,
        _count: {
          select: {
            retailerPosts: true,
          },
        },
        retailerPosts: {
          select: {
            rating: true,
          },
        },
      },
    });

    // Filter retailers by distance and add distance to each retailer
    const nearbyRetailers = retailers
      .map((retailer) => {
        // Skip retailers without location data
        if (!retailer.lat || !retailer.lng) return null;

        const distance = calculateDistance(
          { latitude: parseFloat(lat), longitude: parseFloat(lng) },
          {
            latitude: parseFloat(retailer.lat),
            longitude: parseFloat(retailer.lng),
          }
        );

        // Calculate average rating
        const avgRating =
          retailer.retailerPosts.length > 0
            ? retailer.retailerPosts.reduce(
                (sum, post) => sum + post.rating,
                0
              ) / retailer.retailerPosts.length
            : 0;

        return {
          id: retailer.id,
          email: retailer.email,
          address: retailer.address,
          type: retailer.type,
          lat: retailer.lat,
          lng: retailer.lng,
          likes: retailer.Like,
          distance: Number(distance.toFixed(2)),
          averageRating: Number(avgRating.toFixed(1)),
          totalPosts: retailer._count.retailerPosts,
        };
      })
      .filter((retailer) => retailer && retailer.distance <= radius) // Filter out null retailers and those outside radius
      .sort((a, b) => a.distance - b.distance);

    console.log("data", nearbyRetailers);
    res.json(nearbyRetailers);
  } catch (error) {
    console.error("Error getting nearby retailers:", error);
    res.status(500).json({
      message: "Error getting nearby retailers",
      error: error.message,
    });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { description } = req.body;
    const { id: userId } = req.user;

    const post = await prisma.post.findUnique({
      where: { id: parseInt(id) },
      include: { customer: true },
    });

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.customerId !== userId) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this post" });
    }

    const updatedPost = await prisma.post.update({
      where: { id: parseInt(id) },
      data: { description },
      include: {
        customer: true,
        retailer: true,
        likes: true,
        coupons: true,
      },
    });

    res.json(updatedPost);
  } catch (error) {
    console.error("Error updating post:", error);
    res.status(500).json({ message: "Error updating post" });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { id: userId } = req.user;

    const post = await prisma.post.findUnique({
      where: { id: parseInt(id) },
    });

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.customerId !== userId) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this post" });
    }

    await prisma.post.update({
      where: { id: parseInt(id) },
      data: { isDeleted: true },
    });

    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).json({ message: "Error deleting post" });
  }
};

exports.likePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { id: userId } = req.user;

    const existingLike = await prisma.like.findFirst({
      where: {
        postId: parseInt(id),
        userId,
      },
    });

    if (existingLike) {
      await prisma.like.delete({
        where: { id: existingLike.id },
      });
      res.json({ message: "Post unliked successfully" });
    } else {
      await prisma.like.create({
        data: {
          postId: parseInt(id),
          userId,
        },
      });

      // Check if post has reached 15 likes
      const likesCount = await prisma.like.count({
        where: { postId: parseInt(id) },
      });

      if (likesCount === 15) {
        // Notify retailer about milestone reached
        // You can implement notification logic here
      }

      res.json({ message: "Post liked successfully" });
    }
  } catch (error) {
    console.error("Error liking/unliking post:", error);
    res.status(500).json({ message: "Error processing like" });
  }
};

exports.createCoupon = async (req, res) => {
  try {
    const { postId } = req.params;
    const { code, discount, expiresAt } = req.body;
    const { id: retailerId } = req.user;

    const post = await prisma.post.findUnique({
      where: { id: parseInt(postId) },
      include: { likes: true },
    });

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.retailerId !== retailerId) {
      return res
        .status(403)
        .json({ message: "Not authorized to create coupon for this post" });
    }

    // if (post.likes.length < 15) {
    //   return res.status(400).json({ message: 'Post needs at least 15 likes to create a coupon' });
    // }

    const coupon = await prisma.coupon.create({
      data: {
        code,
        discount,
        postId: parseInt(postId),
        retailerId,
        expiresAt: new Date(expiresAt),
      },
    });

    res.status(201).json(coupon);
  } catch (error) {
    console.error("Error creating coupon:", error);
    res.status(500).json({ message: "Error creating coupon" });
  }
};

exports.getCoupons = async (req, res) => {
  try {
    const { id: userId } = req.user;

    const coupons = await prisma.coupon.findMany({
      where: {
        post: {
          customerId: userId,
        },
        isUsed: false,
        expiresAt: {
          gt: new Date(),
        },
      },
      include: {
        post: true,
        retailer: true,
      },
    });

    res.json(coupons);
  } catch (error) {
    console.error("Error fetching coupons:", error);
    res.status(500).json({ message: "Error fetching coupons" });
  }
};

exports.getRetailerCoupons = async (req, res) => {
  try {
    const { id: retailerId } = req.user;

    const coupons = await prisma.coupon.findMany({
      where: {
        retailerId,
      },
      include: {
        post: {
          include: {
            customer: true,
          },
        },
        retailer: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(coupons);
  } catch (error) {
    console.error("Error fetching retailer coupons:", error);
    res.status(500).json({ message: "Error fetching retailer coupons" });
  }
};

exports.getCouponStats = async (req, res) => {
  try {
    const { id: retailerId } = req.user;

    const coupons = await prisma.coupon.findMany({
      where: {
        retailerId,
      },
    });

    const now = new Date();
    const stats = {
      total: coupons.length,
      active: coupons.filter((c) => !c.isUsed && new Date(c.expiresAt) > now)
        .length,
      redeemed: coupons.filter((c) => c.isUsed).length,
      expired: coupons.filter((c) => !c.isUsed && new Date(c.expiresAt) <= now)
        .length,
      averageDiscount:
        coupons.length > 0
          ? coupons.reduce((acc, c) => acc + c.discount, 0) / coupons.length
          : 0,
    };

    res.json(stats);
  } catch (error) {
    console.error("Error fetching coupon stats:", error);
    res.status(500).json({ message: "Error fetching coupon statistics" });
  }
};

exports.redeemCoupon = async (req, res) => {
  try {
    const { id: couponId } = req.params;
    const { id: retailerId } = req.user;

    const coupon = await prisma.coupon.findFirst({
      where: {
        id: parseInt(couponId),
        retailerId,
      },
    });

    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }

    if (coupon.isUsed) {
      return res
        .status(400)
        .json({ message: "Coupon has already been redeemed" });
    }

    if (new Date(coupon.expiresAt) <= new Date()) {
      return res.status(400).json({ message: "Coupon has expired" });
    }

    const updatedCoupon = await prisma.coupon.update({
      where: { id: parseInt(couponId) },
      data: {
        isUsed: true,
        redeemedAt: new Date(),
      },
      include: {
        post: {
          include: {
            customer: true,
          },
        },
      },
    });

    res.json(updatedCoupon);
  } catch (error) {
    console.error("Error redeeming coupon:", error);
    res.status(500).json({ message: "Error redeeming coupon" });
  }
};

exports.extendCouponExpiry = async (req, res) => {
  try {
    const { id: couponId } = req.params;
    const { newExpiryDate } = req.body;
    const { id: retailerId } = req.user;

    const coupon = await prisma.coupon.findFirst({
      where: {
        id: parseInt(couponId),
        retailerId,
      },
    });

    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }

    if (coupon.isUsed) {
      return res
        .status(400)
        .json({ message: "Cannot extend expiry of redeemed coupon" });
    }

    const updatedCoupon = await prisma.coupon.update({
      where: { id: parseInt(couponId) },
      data: {
        expiresAt: new Date(newExpiryDate),
      },
      include: {
        post: {
          include: {
            customer: true,
          },
        },
      },
    });

    res.json(updatedCoupon);
  } catch (error) {
    console.error("Error extending coupon expiry:", error);
    res.status(500).json({ message: "Error extending coupon expiry" });
  }
};
