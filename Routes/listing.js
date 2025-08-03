const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const {
    listingSchema,
    reviewSchema
} = require("../schema.js");
const Listing = require("../models/listing.js");
const {
    isLoggedIn
} = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer = require("multer");
// const upload = multer({dest: 'uploads/'})

const validateListing = (req, res, next) => {
    let {
        error
    } = listingSchema.validate(req.body);
    if (error) {
        let errmsg = error.details.map((el) => el.message).join(",")
        throw new ExpressError(400, errmsg);
    } else {
        next();
    }
}
// Index Route
router.route("/")
    .get(wrapAsync(listingController.index))
    .post(isLoggedIn, validateListing, wrapAsync(listingController.createListing)
);

// New Route
router.get("/new", isLoggedIn, listingController.renderNewForm)


// Show Route
router.route("/:id")
    .get(wrapAsync(listingController.showListing))
    .put(isLoggedIn, validateListing, wrapAsync(listingController.updateListing))
    .delete(isLoggedIn, wrapAsync(listingController.destroyListing)
);





//Edit rout
router.get("/:id/edit", isLoggedIn, wrapAsync(listingController.renderEditForm));


module.exports = router;