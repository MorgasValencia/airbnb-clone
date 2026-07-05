const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  createAccommodation,
  getAccommodations,
  updateAccommodation,
  deleteAccommodation,
} = require("../controllers/accommodationController");

router.get("/", getAccommodations);
router.post("/", auth, createAccommodation);
router.put("/:id", auth, updateAccommodation);
router.delete("/:id", auth, deleteAccommodation);

module.exports = router;
