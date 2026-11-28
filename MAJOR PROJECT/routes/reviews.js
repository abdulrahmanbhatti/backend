const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAcync = require("../utils/wrapAsync.js");
const {
  validateReview,
  isLoggedIn,
  isReviewAuthor,
} = require("../middleware.js");

const {
  create,

  deletes,
} = require("../controllers/reviews.js");

const Review = require("../models/review.js");
const Listing = require("../models/listing.js");

// Post Review Route
router.post("/", validateReview, isLoggedIn, wrapAcync(create));

// Delete Review Route
router.delete("/:reviewId", isLoggedIn, isReviewAuthor, wrapAcync(deletes));

module.exports = router;
