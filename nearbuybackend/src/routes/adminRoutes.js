const express = require('express');
const { createRetailer, getStats } = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/retailers', authMiddleware(['ADMIN']), createRetailer);
router.get('/stats', authMiddleware(['ADMIN']), getStats);

module.exports = router;