const express = require("express");
const {
  getProducts,
  getProductsByRetailerId,
} = require("../controllers/productController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authMiddleware(["CUSTOMER", "RETAILER"]), getProducts);
router.get(
  "/by-retailer/:retailerId",
  authMiddleware(["customer", "retailer"]),
  getProductsByRetailerId
);

module.exports = router;
