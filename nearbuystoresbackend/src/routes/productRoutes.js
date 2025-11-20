const express = require('express');
const { getProducts } = require('../controllers/productController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authMiddleware(['CUSTOMER', 'RETAILER']), getProducts);

module.exports = router;
