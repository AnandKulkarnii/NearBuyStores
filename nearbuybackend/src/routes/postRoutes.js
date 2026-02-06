const express = require('express');
const router = express.Router();
const {
  createPost,
  updatePost,
  deletePost,
  getNearbyPosts,
  getUserPosts,
  getRetailerPosts,
  getRetailerStats,
  getNearbyRetailers,
  likePost,
  createCoupon,
  getCoupons,
  getRetailerCoupons,
  getCouponStats,
  redeemCoupon,
  extendCouponExpiry
} = require('../controllers/postController');
const authMiddleware = require('../middleware/authMiddleware');

// Post management routes
router.post('/', authMiddleware(['CUSTOMER']), createPost);
router.put('/:id', authMiddleware(['CUSTOMER']), updatePost);
router.delete('/:id', authMiddleware(['CUSTOMER']), deletePost);

// Post retrieval routes
router.get('/nearby', authMiddleware(['CUSTOMER', 'RETAILER']), getNearbyPosts);
router.get('/user', authMiddleware(['CUSTOMER']), getUserPosts);
router.get('/retailer/nearby', getNearbyRetailers);
router.get('/retailer/:retailerId', authMiddleware(['CUSTOMER', 'RETAILER']), getRetailerPosts);
router.get('/retailer/:retailerId/stats', authMiddleware(['CUSTOMER', 'RETAILER']), getRetailerStats);

// Like functionality
router.post('/:id/like', authMiddleware(['CUSTOMER']), likePost);

// Customer Coupon routes
router.post('/:postId/coupons', authMiddleware(['RETAILER']), createCoupon);
router.get('/coupons', authMiddleware(['CUSTOMER']), getCoupons);

// Retailer Coupon management routes
router.get('/retailerupdate/coupons', authMiddleware(['RETAILER']), getRetailerCoupons);
router.get('/retailerupdate/coupon-stats', authMiddleware(['RETAILER']), getCouponStats);
router.post('/coupons/:id/redeem', authMiddleware(['RETAILER']), redeemCoupon);
router.put('/coupons/:id/extend', authMiddleware(['RETAILER']), extendCouponExpiry);

module.exports = router;