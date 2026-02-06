const express = require("express");
const {
  createAd,
  getAdsForLocation,
  getMyAds,
  deleteAd,
  updateAd,
} = require("../controllers/adController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware(["RETAILER"]), createAd);
router.get("/", getAdsForLocation);
router.get("/ads", authMiddleware(["RETAILER"]), getMyAds);
router.delete("/:id", authMiddleware(["RETAILER"]), deleteAd);
router.put("/:id", authMiddleware(["RETAILER"]), updateAd);

module.exports = router;
