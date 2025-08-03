
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const mongoose = require("mongoose");

module.exports.createReview = (async (req, res) => {
    const {
        id
    } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
        req.flash("error", "Listing not found.");
        return res.redirect("/listing");
    }

    const newReview = new Review(req.body.review);
    newReview.author = req.user._id;
    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();

    req.flash("success", "Review added successfully!");
    res.redirect(`/listing/${id}`);
})

module.exports.destroyReview = (async (req, res) => {
    const {
        id,
        reviewId
    } = req.params;

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
        throw new ExpressError(400, "Invalid review ID");
    }

    await Review.findByIdAndDelete(reviewId);
    await Listing.findByIdAndUpdate(id, {
        $pull: {
            reviews: reviewId
        }
    });

    req.flash("success", "Review deleted successfully!");
    res.redirect(`/listing/${id}`);
})