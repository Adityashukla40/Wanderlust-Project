const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const listingController = require("../controllers/listings.js");
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");

// Index & Create
router.route("/")
    .get(wrapAsync(listingController.index))
    .post(
        isLoggedIn,
        upload.single("listing[image]"), // updated: matches name="image" in form
        validateListing,
        wrapAsync(listingController.createListing)
    );

// CATEGORY ROUTE
router.get("/category/:category",
    wrapAsync( listingController.categoryListings)
);

// New Form
router.get("/new", isLoggedIn, listingController.renderNewForm);

// Show, Update & Delete
router.route("/:id")
    .get(wrapAsync(listingController.ShowListing))
    .put(
        isLoggedIn,
        isOwner,
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingController.updateListing)
    )
    .delete(isOwner, wrapAsync(listingController.deleteListing));

// Edit Form
router.get(
  "/:id/edit", 
  isLoggedIn, isOwner, 
  wrapAsync(listingController.renderEditForm)
);

module.exports = router;
