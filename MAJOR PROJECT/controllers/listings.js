const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExperessError.js");

module.exports.index = async (req, res) => {
  let listingData = await Listing.find({});
  res.render("listing/index.ejs", {
    listingData,
  });
};

module.exports.renderNewForm = (req, res) => {
  res.render("listing/new.ejs");
};

module.exports.show = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist ");
    return res.redirect("/listings");
  }
  console.log(listing);

  res.render("listing/show.ejs", { listing });
};

module.exports.create = async (req, res, next) => {
  let url = req.file ? req.file.path : "";
  let filename = req.file ? req.file.filename : "";

  const newListing = new Listing(req.body.listing || req.body.Listing);
  if (!req.body.listing) {
    throw new ExpressError(400, "send valid data for listing ");
  }
  newListing.owner = req.user._id;
  newListing.image = { url, filename };
  await newListing.save();
  req.flash("success", "New Listing Created!");
  res.redirect("/listings");
};

module.exports.edit = async (req, res) => {
  let { id } = req.params;
  if (id && id.startsWith(":")) id = id.slice(1);
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist ");
    return res.redirect("/listings");
  }
  res.render("listing/edit.ejs", { listing });
};

module.exports.update = async (req, res) => {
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
  req.flash("success", "Listing Updated!");
  res.redirect(`/listings/${id}`);
};

module.exports.deletes = async (req, res) => {
  let { id } = req.params;
  if (id && id.startsWith(":")) id = id.slice(1);

  const deleteListing = await Listing.findByIdAndDelete(id);
  console.log(deleteListing);
  req.flash("success", "Listing Deleted!");
  res.redirect("/listings");
};
