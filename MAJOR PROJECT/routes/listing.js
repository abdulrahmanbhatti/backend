const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");
const wrapAcync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExperessError.js");
const { listingSchema } = require("../schema.js");

const validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);
  if (error) {
    let errorMessage = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errorMessage);
  } else {
    next();
  }
};

// app.get("/test", async (req, res) => {
//   let sampleListing = new Listing({
//     title: "MY Home"
//     description: "this is my home",
//     price: 1200,
//     location: "Multan",
//     country: "Pakistan",
//   });
//   await sampleListing.save();
//   console.log("sample was saved");
//   res.send("successful testing");
// });
router.get(
  "/",
  wrapAcync(async (req, res) => {
    let listingData = await Listing.find({});
    res.render("listing/index.ejs", {
      listingData,
    });
  }),
);

// router.get(
//   "/listing",
//   wrapAcync(async (req, res) => {
//     let listingData = await Listing.find({});
//     res.render("listing/index.ejs", { listingData });
//   }),
// );

router.get("/new", (req, res) => {
  res.render("listing/new.ejs");
});
router.get(
  "/:id",
  wrapAcync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).populate("reviews");
    res.render("listing/show.ejs", { listing });
  }),
);

router.post(
  "/",
  validateListing,
  wrapAcync(async (req, res, next) => {
    //   let {title ,description ,image,price,location,country} = req.body;
    //   let listing = new Listing({
    //     title:title,
    //     description:description,
    //     image:image,
    //     price:price,
    //     location:location,
    //     country:country,
    //   })
    //  await listing.save()
    //   res.redirect("listings")

    const newListing = new Listing(req.body.listing || req.body.Listing);
    if (!req.body.listing) {
      throw new ExpressError(400, "send valid data for listing ");
    }
    await newListing.save();
    req.flash("success", "New Listing create ");
    res.redirect("/listings");
  }),
);

// app.get("/listing/:id/edit", async (req, res) => {
//   let { id } = req.params;
//   const listing = await Listing.findById(id);

//   res.render("listing/edit.ejs", { listing });
// });

// router.get(
//   "/listings/:id/edit",
//   wrapAcync(async (req, res) => {
//     let { id } = req.params;
//     if (id && id.startsWith(":")) id = id.slice(1);
//     const listing = await Listing.findById(id);
//     res.render("listing/edit.ejs", { listing });
//   }),
// );

router.get(
  "/:id/edit",
  wrapAcync(async (req, res) => {
    let { id } = req.params;
    if (id && id.startsWith(":")) id = id.slice(1);
    const listing = await Listing.findById(id);
    res.render("listing/edit.ejs", { listing });
  }),
);

router.put(
  "/:id",
  validateListing,
  wrapAcync(async (req, res) => {
    let { id } = req.params;
    if (id && id.startsWith(":")) id = id.slice(1);
    let updatedListing = { ...req.body.listing };
    if (typeof updatedListing.image === "string") {
      updatedListing.image = {
        filename: "listingimage",
        url: updatedListing.image,
      };
    }
    await Listing.findByIdAndUpdate(id, updatedListing);
    res.redirect(`/listings/${id}`);
  }),
);

router.delete(
  "/:id",
  wrapAcync(async (req, res) => {
    let { id } = req.params;
    if (id && id.startsWith(":")) id = id.slice(1);
    const deleteListing = await Listing.findByIdAndDelete(id);
    console.log(deleteListing);

    res.redirect("/listings");
  }),
);

module.exports = router;
