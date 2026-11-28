const express = require("express");
const router = express.Router({ mergeParams: true });
const User = require("../models/user");
const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");
const { SaveRedirectUrl } = require("../middleware.js");
const {
  signupForm,
  signup,
  loginForm,
  logout,
  login,
} = require("../controllers/users.js");

router.route("/signup").get(signupForm).post(wrapAsync(signup));

router
  .route("/login")
  .get(loginForm)
  .post(
    SaveRedirectUrl,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    login,
  );

router.get("/logout", logout);

module.exports = router;
