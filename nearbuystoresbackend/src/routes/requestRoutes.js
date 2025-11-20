const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  createRequest,
  getRequestsForCustomer,
  getRequestsForRetailer,
  acceptRequest,
  rejectRequest
} = require('../controllers/requestController');

const router = express.Router();

router.post('/', authMiddleware(['CUSTOMER']), createRequest);
router.get('/customer', authMiddleware(['CUSTOMER']), getRequestsForCustomer);
router.get('/retailer', authMiddleware(['RETAILER']), getRequestsForRetailer);
router.post('/:id/accept', authMiddleware(['RETAILER']), acceptRequest);
router.post('/:id/reject', authMiddleware(['RETAILER']), rejectRequest);

module.exports = router;
