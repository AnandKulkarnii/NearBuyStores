const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { createMessage, getMessagesForRequest } = require('../controllers/requestController');

const router = express.Router();

router.post('/', authMiddleware(['CUSTOMER', 'RETAILER']), createMessage);
router.get('/:requestId/:retailerRequestId', authMiddleware(['CUSTOMER', 'RETAILER']), getMessagesForRequest);

module.exports = router;
