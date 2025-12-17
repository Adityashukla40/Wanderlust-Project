const Listing = require("../models/listing.js");
const {forwardGeocode} = require("../utils/geocode.js");
const maptiler = require("@maptiler/client");
const { geocoding } = maptiler;
maptiler.config.apiKey = process.env.MAP_KEY;

//Forward Geocoding Function 
const geocode = async (location) => {
    const response = await maptiler.geocoding.forward(location, { limit: 1 });
    if (!response.features || response.features.length === 0) return null;

    return response.features[0].geometry; // { type:"Point", coordinates:[lng,lat] }
};

module.exports.index = async (req, res) => {
    const { search } = req.query;
    let listings;   

    if (search && search.trim() !== "") {
        listings = await Listing.find({
            $or: [
                { title: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } }
            ]
        });
        if (listings.length === 0) {
            req.flash("error", `No listings found for "${search}"`);
            return res.redirect("/listings");
        }
    } else {
        listings = await Listing.find({});
    }

    res.render("listings/index", { listings, search });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.ShowListing = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: { path: "author" },
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    res.render("listings/show.ejs", { 
        listing,
    mapKey: process.env.MAP_KEY 
});
};

module.exports.createListing = async (req, res, next) => {
    let url =  req.file.path;
    let filename = req.file.filename;
    
 if (req.body.listing.category && !Array.isArray(req.body.listing.category)) {
        req.body.listing.category = [req.body.listing.category];
    }

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = { url, filename}

    // 3️ GEOCODING (main part)
    const location = req.body.listing.location;
    const geoData = await geocode(location);

    console.log("GEOCODE RESULT:", geoData);

    if (geoData) {
        newListing.geometry = {
        type: geoData.type || "Point",
        coordinates: geoData.coordinates
    }; 
    }
//Save Listing
    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
    const { id } = req.params;

    if (req.body.listing.category && !Array.isArray(req.body.listing.category)) {
        req.body.listing.category = [req.body.listing.category];
    }

    const listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

 // NEW : Location change hua to new coordinates lao
    if (req.body.listing.location) {
        const geoData = await geocode(req.body.listing.location);
        if (geoData) {
            listing.geometry = geoData;
            await listing.save();
        }
    }

    if (req.file) {
        const url = req.file.path;
        const filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }

    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.deleteListing = async (req, res) => {
    const { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!!");
    res.redirect("/listings");
};

module.exports.categoryListings = async (req, res) => {
  const { category } = req.params;

  const listings = await Listing.find({ category });

  if (listings.length === 0) {
  req.flash("error", "No listings found for this category");
  return res.redirect("/listings");
}

  res.render("listings/index.ejs", { listings, category });
};
