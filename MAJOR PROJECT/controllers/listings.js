const Listing = require("../models/listing.js");
const ExpressError = require("../utils/ExperessError.js");
const geocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;
let geocodingClient = null;
if (mapToken) {
  try {
    geocodingClient = geocoding({ accessToken: mapToken });
  } catch (err) {
    console.warn("Mapbox geocoding disabled:", err.message);
  }
}

module.exports.index = async (req, res) => {
  const { category, search } = req.query;
  let filter = {};

  if (category && category.trim() !== "") {
    filter.category = category.trim();
  }

  if (search && search.trim() !== "") {
    filter.$or = [
      { title: { $regex: search.trim(), $options: "i" } },
      { location: { $regex: search.trim(), $options: "i" } },
      { country: { $regex: search.trim(), $options: "i" } },
    ];
  }

  let listingData = await Listing.find(filter);
  res.render("listing/index.ejs", {
    listingData,
    selectedCategory: category || "",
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

  res.render("listing/show.ejs", { listing });
};

module.exports.create = async (req, res, next) => {
  if (!req.body.listing) {
    throw new ExpressError(400, "send valid data for listing ");
  }

  let geometry = { type: "Point", coordinates: [71.1847, 30.0744] };
  if (geocodingClient && req.body.listing.location) {
    try {
      let response = await geocodingClient
        .forwardGeocode({
          query: req.body.listing.location,
          limit: 1,
        })
        .send();
      if (response.body.features && response.body.features.length) {
        geometry = response.body.features[0].geometry;
      }
    } catch (err) {
      console.warn("Geocoding failed, using default coordinates:", err.message);
    }
  }

  let url = req.file ? req.file.path : "";
  let filename = req.file ? req.file.filename : "";

  const newListing = new Listing(req.body.listing || req.body.Listing);
  newListing.owner = req.user._id;
  newListing.image = { url, filename };
  newListing.geometry = geometry;

  let savedListing = await newListing.save();
  console.log(savedListing);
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

  let orgUrl = listing.image ? listing.image.url || listing.image : "";
  if (typeof orgUrl === "string" && orgUrl.includes("/upload")) {
    orgUrl = orgUrl.replace("/upload", "/upload/w_250,e_blur:100");
  }
  res.render("listing/edit.ejs", { listing, orgUrl });
};

module.exports.update = async (req, res) => {
  let { id } = req.params;
  if (id && id.startsWith(":")) id = id.slice(1);
  let updatedListing = { ...req.body.listing };

  if (geocodingClient && req.body.listing && req.body.listing.location) {
    try {
      let response = await geocodingClient
        .forwardGeocode({
          query: req.body.listing.location,
          limit: 1,
        })
        .send();
      if (response.body.features && response.body.features.length) {
        updatedListing.geometry = response.body.features[0].geometry;
      }
    } catch (err) {
      console.warn("Geocoding failed during update:", err.message);
    }
  }

  let listing = await Listing.findByIdAndUpdate(id, updatedListing);
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist ");
    return res.redirect("/listings");
  }

  if (typeof req.file !== "undefined") {
    let url = req.file ? req.file.path : "";
    let filename = req.file ? req.file.filename : "";
    listing.image = { url, filename };
    await listing.save();
  } else if (
    typeof updatedListing.image === "string" &&
    updatedListing.image.trim() !== ""
  ) {
    listing.image = {
      filename: "listingimage",
      url: updatedListing.image.trim(),
    };
    await listing.save();
  }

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