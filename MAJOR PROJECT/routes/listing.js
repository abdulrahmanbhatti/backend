const express = require("express");
const router = express.Router();
const multer = require("multer");
const { storage } = require("../cloud_config.js");
const upload = multer({ storage });

const wrapAcync = require("../utils/wrapAsync.js");

const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const {
  index,
  renderNewForm,
  create,
  show,
  edit,
  update,
  deletes,
} = require("../controllers/listings.js");

router
  .route("/")
  .get(wrapAcync(index))
  .post(
    isLoggedIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAcync(create),
  );

router.get("/new", isLoggedIn, renderNewForm);

router
  .route("/:id")
  .get(wrapAcync(show))
  .put(
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),
    validateListing,

    wrapAcync(update),
  )
  .delete(isLoggedIn, isOwner, wrapAcync(deletes));

router.get("/:id/edit", isLoggedIn, isOwner, wrapAcync(edit));

module.exports = router;
